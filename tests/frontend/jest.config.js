module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  // parse5 8 and entities 9 ship ESM only; transform these for CommonJS jsdom tests.
  transformIgnorePatterns: ['/node_modules/(?!parse5/|entities/)'],
  transform: {
    '^.+/node_modules/(?:parse5|entities)/.+\\.js$': ['babel-jest', {
      plugins: ['@babel/plugin-transform-export-namespace-from', '@babel/plugin-transform-modules-commonjs'],
    }],
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  testMatch: ['**/*.test.js'],
};
