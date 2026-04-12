// tests/rooms.test.js
// Tests de los endpoints de salas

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

let token;
let createdRoomId;

beforeAll(async () => {
  const baseUri = getMongoUri().replace(/\/$/, '');
  await mongoose.connect(baseUri + '/chat_rooms_test');

  // Registrar usuario de prueba
  const res = await request(app).post('/api/auth/register').send({
    username: 'roomtester',
    email: 'rooms@example.com',
    password: 'password123',
  });
  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('GET /api/rooms', () => {
  it('requiere autenticación', async () => {
    const res = await request(app).get('/api/rooms');
    expect(res.status).toBe(401);
  });

  it('devuelve la lista de salas', async () => {
    const res = await request(app)
      .get('/api/rooms')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('rooms');
    expect(Array.isArray(res.body.rooms)).toBe(true);
  });
});

describe('POST /api/rooms', () => {
  it('crea una sala correctamente', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'General', description: 'Sala general de prueba' });

    expect(res.status).toBe(201);
    expect(res.body.room).toHaveProperty('name', 'General');
    expect(res.body.room).toHaveProperty('createdBy');

    createdRoomId = res.body.room._id;
  });

  it('rechaza sala con nombre duplicado', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'General' });

    expect(res.status).toBe(409);
  });

  it('rechaza sala sin nombre', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Sin nombre' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/rooms/:id/messages', () => {
  it('devuelve historial de mensajes (vacío al inicio)', async () => {
    const res = await request(app)
      .get(`/api/rooms/${createdRoomId}/messages`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('messages');
    expect(res.body).toHaveProperty('pagination');
    expect(Array.isArray(res.body.messages)).toBe(true);
  });

  it('devuelve 404 para sala inexistente', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/rooms/${fakeId}/messages`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
