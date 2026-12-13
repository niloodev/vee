import { describe, expect, it } from "vitest";

import { contrast } from "./contrast";

describe("contrast", () => {
  it("follows the WCAG scale in any order", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contrast("#4ee98a", "#4ee98a")).toBe(1);
  });
});
