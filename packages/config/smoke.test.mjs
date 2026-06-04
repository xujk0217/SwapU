import assert from "node:assert/strict";
import test from "node:test";
import eslintConfig from "./eslint.config.js";
import prettierConfig from "./.prettierrc.json" with { type: "json" };

test("shared config exports eslint and prettier settings", () => {
  assert.ok(Array.isArray(eslintConfig));
  assert.equal(prettierConfig.semi, true);
});
