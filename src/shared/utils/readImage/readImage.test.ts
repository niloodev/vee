import { afterEach, describe, expect, it, vi } from "vitest";

import { fitWithin, readImage, squareOf } from "./readImage";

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

describe("squareOf", () => {
  it("cuts the middle of a cover", () => {
    expect(squareOf(480, 720, true)).toEqual({
      x: 0,
      y: 120,
      width: 480,
      height: 480,
    });
  });

  it("leaves room around what cannot be cut", () => {
    expect(squareOf(128, 64, false)).toEqual({
      x: 0,
      y: -32,
      width: 128,
      height: 128,
    });
  });
});

describe("readImage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refuses a file over 20 MB before decoding it", async () => {
    const decode = vi.fn();
    vi.stubGlobal("createImageBitmap", decode);
    const huge = new Blob(["x"]);
    Object.defineProperty(huge, "size", { value: 21 * 1024 * 1024 });

    await expect(readImage(huge, limits)).rejects.toThrow("too large");
    expect(decode).not.toHaveBeenCalled();
  });

  it("refuses a small file that unfolds into too many pixels", async () => {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 10_000, height: 10_000, close })),
    );

    await expect(readImage(new Blob(["x"]), limits)).rejects.toThrow("pixels");
    expect(close).toHaveBeenCalled();
  });
});
