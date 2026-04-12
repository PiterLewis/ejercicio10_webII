// tests/socket.test.js
// Tests de integración de Socket.IO (chat en tiempo real)

import { io as ioClient } from 'socket.io-client';
import mongoose from 'mongoose';
import request from 'supertest';
import { app, httpServer } from '../src/app.js';

const TEST_DB = process.env.MONGODB_URI?.replace(/\/[^/]*$/, '/chat_test_socket')
  ?? 'mongodb://localhost:27017/chat_test_socket';

const PORT = 4001;
let token;
let roomId;
let serverUrl;

beforeAll(async () => {
  await mongoose.connect(TEST_DB);

  // Arrancar servidor HTTP en puerto de test
  await new Promise((resolve) => httpServer.listen(PORT, resolve));
  serverUrl = `http://localhost:${PORT}`;

  // Registrar usuario y crear sala
  const authRes = await request(app).post('/api/auth/register').send({
    username: 'socketuser',
    email: 'socket@example.com',
    password: 'password123',
  });
  token = authRes.body.token;

  const roomRes = await request(app)
    .post('/api/rooms')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'TestRoom', description: 'Sala de tests' });
  roomId = roomRes.body.room._id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => httpServer.close(resolve));
});

// Helper para crear un cliente autenticado
const createClient = (jwtToken) => {
  return ioClient(serverUrl, {
    auth: { token: `Bearer ${jwtToken}` },
    transports: ['websocket'],
  });
};

// Helper para esperar un evento con timeout
const waitForEvent = (socket, event, timeout = 3000) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout esperando '${event}'`)), timeout);
    socket.once(event, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });
};

describe('Autenticación Socket.IO', () => {
  it('rechaza conexión sin token', (done) => {
    const client = ioClient(serverUrl, { transports: ['websocket'] });

    client.on('connect_error', (err) => {
      expect(err.message).toContain('Token');
      client.close();
      done();
    });
  });

  it('rechaza conexión con token inválido', (done) => {
    const client = ioClient(serverUrl, {
      auth: { token: 'Bearer token-invalido' },
      transports: ['websocket'],
    });

    client.on('connect_error', (err) => {
      expect(err.message).toContain('inválido');
      client.close();
      done();
    });
  });

  it('acepta conexión con token válido', (done) => {
    const client = createClient(token);

    client.on('connect', () => {
      expect(client.connected).toBe(true);
      client.close();
      done();
    });

    client.on('connect_error', done);
  });
});

describe('Eventos de sala (room:join / room:leave)', () => {
  let client;

  beforeEach(() => {
    client = createClient(token);
  });

  afterEach(() => {
    client.close();
  });

  it('emite room:joined al unirse a una sala', (done) => {
    client.on('connect', () => {
      client.emit('room:join', { roomId });

      client.once('room:joined', (data) => {
        expect(data).toHaveProperty('room');
        expect(data).toHaveProperty('users');
        expect(data).toHaveProperty('history');
        expect(data.room.id).toBe(roomId);
        done();
      });
    });
  });

  it('notifica room:user-joined a otros clientes en la sala', async () => {
    // Primer cliente se une
    const client1 = createClient(token);
    await new Promise((resolve) => client1.on('connect', resolve));
    client1.emit('room:join', { roomId });
    await waitForEvent(client1, 'room:joined');

    // Registrar segundo usuario
    const auth2 = await request(app).post('/api/auth/register').send({
      username: 'socketuser2',
      email: 'socket2@example.com',
      password: 'password123',
    });
    const client2 = createClient(auth2.body.token);
    await new Promise((resolve) => client2.on('connect', resolve));

    // Esperar notificación en client1
    const notifyPromise = waitForEvent(client1, 'room:user-joined');
    client2.emit('room:join', { roomId });

    const notification = await notifyPromise;
    expect(notification.user.username).toBe('socketuser2');

    client1.close();
    client2.close();
  });
});

describe('Mensajería en tiempo real (chat:message)', () => {
  let client;

  beforeEach(async () => {
    client = createClient(token);
    await new Promise((resolve) => client.on('connect', resolve));
    client.emit('room:join', { roomId });
    await waitForEvent(client, 'room:joined');
  });

  afterEach(() => {
    client.close();
  });

  it('recibe el mensaje enviado (persistido en MongoDB)', (done) => {
    client.once('chat:message', (msg) => {
      expect(msg).toHaveProperty('content', 'Hola mundo');
      expect(msg).toHaveProperty('user');
      expect(msg).toHaveProperty('timestamp');
      expect(msg.roomId).toBe(roomId);
      done();
    });

    client.emit('chat:message', { roomId, content: 'Hola mundo' });
  });

  it('el historial incluye mensajes anteriores al unirse', async () => {
    // Enviar un mensaje
    await new Promise((resolve) => {
      client.once('chat:message', resolve);
      client.emit('chat:message', { roomId, content: 'Mensaje de historial' });
    });

    // Reconectarse y comprobar historial
    const client2 = createClient(token);
    await new Promise((resolve) => client2.on('connect', resolve));

    client2.emit('room:join', { roomId });
    const joinData = await waitForEvent(client2, 'room:joined');

    expect(joinData.history.length).toBeGreaterThan(0);
    client2.close();
  });
});

describe('Indicador de escritura (chat:typing)', () => {
  it('emite chat:typing a otros clientes de la sala', async () => {
    const auth2 = await request(app).post('/api/auth/login').send({
      email: 'socket2@example.com',
      password: 'password123',
    });

    const client1 = createClient(token);
    const client2 = createClient(auth2.body.token);

    await Promise.all([
      new Promise((resolve) => client1.on('connect', resolve)),
      new Promise((resolve) => client2.on('connect', resolve)),
    ]);

    client1.emit('room:join', { roomId });
    client2.emit('room:join', { roomId });

    await Promise.all([
      waitForEvent(client1, 'room:joined'),
      waitForEvent(client2, 'room:joined'),
    ]);

    const typingPromise = waitForEvent(client1, 'chat:typing');
    client2.emit('chat:typing', { roomId });

    const typingData = await typingPromise;
    expect(typingData.user.username).toBe('socketuser2');

    client1.close();
    client2.close();
  });
});
