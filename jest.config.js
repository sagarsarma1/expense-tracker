export default {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  moduleFileExtensions: ['js', 'json', 'node'],
  testMatch: [
    "**/backend/tests/**/*.test.js",
    "**/frontend/tests/**/*.test.js",
    "**/tests/**/*.test.js"
  ],
  setupFilesAfterEnv: ['./jest.setup.js'],
};