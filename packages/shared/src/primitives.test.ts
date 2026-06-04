import { describe, expect, it } from "vitest";
import { nonEmptyStringSchema, swapuPlaceholder } from "./primitives";

describe("shared primitives", () => {
  it("exports safe placeholder primitives", () => {
    expect(nonEmptyStringSchema.parse("SwapU")).toBe("SwapU");
    expect(swapuPlaceholder.locale).toBe("zh-TW");
  });
});
