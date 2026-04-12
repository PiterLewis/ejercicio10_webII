// tests/teardown.js
// Para mongodb-memory-server tras todos los tests

export default async function globalTeardown() {
  if (global.__MONGOD__) {
    await global.__MONGOD__.stop();
  }
}
