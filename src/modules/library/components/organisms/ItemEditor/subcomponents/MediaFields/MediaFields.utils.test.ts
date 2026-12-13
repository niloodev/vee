import { describe, expect, it } from "vitest";

import { toCount } from "./MediaFields.utils";

describe("toCount", () => {
  it.each([
    [null, 0],
    [2.5, 2],
    [-3, 0],
    [12, 12],
  ])("turns %s into %s", (typed, count) => {
    expect(toCount(typed)).toBe(count);
  });
});
