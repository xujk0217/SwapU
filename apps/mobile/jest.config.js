module.exports = {
  preset: "jest-expo",
  moduleNameMapper: {
    "^@swapu/shared$": "<rootDir>/../../packages/shared/src/index.ts"
  },
  testMatch: ["**/*.test.ts", "**/*.test.tsx"],
  transformIgnorePatterns: []
};
