// tests/setup.js
// Arranca mongodb-memory-server antes de todos los tests

import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;

export default async function globalSetup() {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.JWT_SECRET = 'test-secret-para-jest-32chars-ok';
  process.env.PORT = '0';
  // Guardar referencia para teardown
  global.__MONGOD__ = mongod;
}
