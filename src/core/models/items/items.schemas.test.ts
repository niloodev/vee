// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { IMAGE_TYPES } from "@/shared/utils";

import { MAX_IMAGE_LENGTH } from "./items.schemas";

describe("imageSchema", () => {
  it("keeps the same images as a restore, which would drop the others", () => {
    const source = readFileSync("src-tauri/src/rebuild.rs", "utf8");
    const types = [...source.matchAll(/"data:([^;"]+);base64,"/g)];
    const limit = source.match(/MAX_IMAGE_LENGTH: usize = ([\d_]+)/)?.[1];

    expect(types.map(([, type]) => type)).toEqual([...IMAGE_TYPES]);
    expect(Number(limit?.replaceAll("_", ""))).toBe(MAX_IMAGE_LENGTH);
  });
});
