// tests/auth.test.js
// Tests de los endpoints de autenticación

import request from 'supertest';
import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { app } from '../src/app.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Leer URI del archivo temporal creado por globalSetup
const getMongoUri = () => {
  try {
    return readFileSync(join(__dirname, '.mongo-uri.tmp'), 'utf-8').trim();
  } catch {
    return process.env.MONGODB_URI;
  }
};

process.env.JWT_SECRET = 'test-secret-para-jest-32chars-ok';

beforeAll(async () => {
  const baseUri = getMongoUri().replace(/\/$/, '');
  await mongoose.connect(baseUri + '/chat_auth_test');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('POST /api/auth/register', () => {
  it('registra un nuevo usuario y devuelve token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('username', 'testuser');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('rechaza registro con email duplicado', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'otrousuario',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(409);
  });

  it('rechaza registro con datos inválidos', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'u',
      email: 'no-es-un-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('errors');
  });
});

describe('POST /api/auth/login', () => {
  it('hace login y devuelve token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('email', 'test@example.com');
  });

  it('rechaza credenciales incorrectas', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  let token;

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123',
    });
    token = res.body.token;
  });

  it('devuelve el perfil del usuario autenticado', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('username', 'testuser');
  });

  it('rechaza solicitud sin token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
