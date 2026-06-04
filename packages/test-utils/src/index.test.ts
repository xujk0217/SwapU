import { describe, expect, it } from "vitest";
import { createSmokeTestName, expectDefined } from "./index";

describe("test utilities", () => {
  it("exports placeholder helpers", () => {
    expect(createSmokeTestName("shared")).toBe("swapu:shared:smoke");
    expect(expectDefined("ok")).toBe("ok");
  });
});
