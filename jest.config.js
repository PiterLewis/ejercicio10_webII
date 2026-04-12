export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  globalSetup: './tests/setup.js',
  globalTeardown: './tests/teardown.js',
  // Ejecutar tests en serie para evitar conflictos de conexión Mongoose
  runner: 'jest-runner',
  maxWorkers: 1,
};
