// tests/setup.js
// Arranca mongodb-memory-server y escribe la URI en un archivo temporal
// para que los workers de Jest puedan leerla

import { MongoMemoryServer } from 'mongodb-memory-server';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let mongod;

export default async function globalSetup() {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  // Escribir URI en archivo temporal para que los test workers lo lean
  writeFileSync(join(__dirname, '.mongo-uri.tmp'), uri, 'utf-8');

  // También intentar vía process.env (funciona en algunos entornos Jest)
  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'test-secret-para-jest-32chars-ok';

  // Guardar referencia para teardown
  global.__MONGOD__ = mongod;
}
