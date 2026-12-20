module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/**/*.test.mjs"],
  setupFiles: ["<rootDir>/tests/setup.cjs"],
  clearMocks: true,
};
