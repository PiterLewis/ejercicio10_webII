// tests/teardown.js
// Detiene mongodb-memory-server y limpia archivos temporales

import { unlinkSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default async function globalTeardown() {
  if (global.__MONGOD__) {
    await global.__MONGOD__.stop();
  }

  const tmpFile = join(__dirname, '.mongo-uri.tmp');
  if (existsSync(tmpFile)) {
    unlinkSync(tmpFile);
  }
}
