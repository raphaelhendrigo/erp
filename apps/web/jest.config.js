const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  testMatch: ['<rootDir>/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@suas/shared$': '<rootDir>/../../packages/shared/src/index.ts',
    '^@suas/ui$': '<rootDir>/../../packages/ui/src/index.ts',
    '^\\.\\./\\.\\./\\.\\./\\.\\./\\.\\./packages/shared/src$':
      '<rootDir>/../../packages/shared/src/index.ts',
    '^\\.\\./\\.\\./\\.\\./lib/(.*)$': '<rootDir>/lib/$1',
  },
};

module.exports = createJestConfig(customJestConfig);
