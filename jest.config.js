export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterFramework: [],
  globalSetup: './tests/setup.js',
  globalTeardown: './tests/teardown.js',
};
