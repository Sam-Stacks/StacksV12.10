// jest.config.js - Backend testing configuration
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/server/**/*.test.js'],
  collectCoverageFrom: [
    'server/**/*.js',
    '!server/node_modules/**',
    '!**/node_modules/**',
  ],
  setupFilesAfterEnv: ['<rootDir>/server/setupTests.js'],
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  testTimeout: 30000, // 30 seconds for analysis tests
  verbose: true,
  collectCoverage: true,
  coverageDirectory: 'coverage/backend',
  coverageReporters: ['text', 'lcov', 'html'],
};