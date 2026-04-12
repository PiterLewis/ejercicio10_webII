// tests/auth.test.js
// Tests de los endpoints de autenticación

import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../src/app.js';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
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

  it('rechaza registro con datos inválidos (email mal formado)', async () => {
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
