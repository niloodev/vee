import { describe, expect, it } from "vitest";

import { CENTERED_VIEW, cropArea, moveView, zoomView } from "./cropArea";

const wide = { width: 1000, height: 600 };
const COVER = 2 / 3;

describe("cropArea", () => {
  it.each([
    ["a wide image", wide, { x: 300, y: 0, width: 400, height: 600 }],
    [
      "a tall image",
      { width: 200, height: 900 },
      { x: 0, y: 300, width: 200, height: 300 },
    ],
  ])("takes the largest centered piece of %s", (_name, size, area) => {
    expect(cropArea(size, COVER, CENTERED_VIEW)).toEqual(area);
  });

  it("shrinks with the zoom", () => {
    expect(cropArea(wide, COVER, { ...CENTERED_VIEW, zoom: 2 })).toEqual({
      x: 400,
      y: 150,
      width: 200,
      height: 300,
    });
  });

  it("never leaves the image", () => {
    const area = cropArea(wide, 1, { zoom: 2, x: 1, y: 0 });

    expect(area).toEqual({ x: 700, y: 0, width: 300, height: 300 });
  });
});

describe("moveView", () => {
  it("moves by a fraction of the frame and stops at the edge", () => {
    const moved = moveView(wide, COVER, CENTERED_VIEW, 0.5, 0.5);
    expect(cropArea(wide, COVER, moved)).toMatchObject({ x: 500, y: 0 });

    const far = moveView(wide, COVER, moved, 9, 0);
    expect(cropArea(wide, COVER, far).x).toBe(600);
    expect(cropArea(wide, COVER, moveView(wide, COVER, far, -0.5, 0)).x).toBe(
      400,
    );
  });
});

describe("zoomView", () => {
  it("stays between the whole frame and the limit", () => {
    expect(zoomView(CENTERED_VIEW, 0.2).zoom).toBe(1);
    expect(zoomView(CENTERED_VIEW, 99).zoom).toBe(4);
  });
});
