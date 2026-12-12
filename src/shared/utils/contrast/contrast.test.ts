import { describe, expect, it } from "vitest";

import { contrast, textOn } from "./contrast";

describe("contrast", () => {
  it("follows the WCAG scale in any order", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contrast("#4ee98a", "#4ee98a")).toBe(1);
  });

  it("picks the readable text color", () => {
    expect(textOn("#4ee98a")).toBe("#07080a");
    expect(textOn("#101060")).toBe("#ffffff");
  });
});
