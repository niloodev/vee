import { describe, expect, it } from "vitest";

import { fitWithin } from "./readImage";

const limits = { maxWidth: 480, maxHeight: 720 };

describe("fitWithin", () => {
  it.each([
    ["a tall image", 1000, 3000, 240, 720],
    ["a wide image", 4800, 100, 480, 10],
    ["a small image", 100, 150, 100, 150],
    ["an extreme strip", 100000, 10, 480, 1],
  ])("keeps the proportion of %s", (_name, width, height, w, h) => {
    expect(fitWithin(width, height, limits)).toEqual({ width: w, height: h });
  });
});
