// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { IMAGE_TYPES } from "@/shared/utils";

import {
  MAX_IMAGE_LENGTH,
  MAX_RATING,
  mediaItemSchema,
  RATING_STEP,
} from "./items.schemas";

describe("rating", () => {
  it.each([
    [0, true],
    [0.5, true],
    [5, true],
    [3.3, false],
    [5.5, false],
    [-0.5, false],
  ])("with %d is valid: %s", (rating, isValid) => {
    expect(mediaItemSchema.shape.rating.safeParse(rating).success).toBe(
      isValid,
    );
  });
});

describe("rating in a restore", () => {
  it("has the same steps and the same most as in the window", () => {
    const source = readFileSync("src-tauri/src/rebuild.rs", "utf8");
    const most = source.match(/\("items", "rating", (\d+)\)/)?.[1];
    const steps = source.match(/round\([^)]*\* (\d+)\) \/ (\d+)/);

    expect(Number(most)).toBe(MAX_RATING);
    expect(steps?.slice(1).map(Number)).toEqual([
      1 / RATING_STEP,
      1 / RATING_STEP,
    ]);
  });
});

describe("imageSchema", () => {
  it("keeps the same images as a restore, which would drop the others", () => {
    const source = readFileSync("src-tauri/src/rebuild.rs", "utf8");
    const types = [...source.matchAll(/"data:([^;"]+);base64,"/g)];
    const limit = source.match(/MAX_IMAGE_LENGTH: usize = ([\d_]+)/)?.[1];

    expect(types.map(([, type]) => type)).toEqual([...IMAGE_TYPES]);
    expect(Number(limit?.replaceAll("_", ""))).toBe(MAX_IMAGE_LENGTH);
  });
});
