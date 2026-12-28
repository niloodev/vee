import { describe, expect, it } from "vitest";

import { between, LAST, progressOf, STEPS, storyAt, viewOf } from "./scenes";
import { H, W } from "./world";

describe("storyAt", () => {
  it("starts in the first scene and ends inside the monitor", () => {
    expect(storyAt(0)).toEqual({ step: 0, isLater: false, travel: 0 });
    expect(storyAt(1).step).toBe(LAST);
    expect(storyAt(1).travel).toBeCloseTo(1);
  });

  it("holds the ends when the scroll goes past them", () => {
    expect(storyAt(-1)).toEqual(storyAt(0));
    expect(storyAt(2)).toEqual(storyAt(1));
  });

  it("never goes back while the page scrolls down", () => {
    const steps = Array.from(
      { length: 201 },
      (_, at) => storyAt(at / 200).step,
    );
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(new Set(steps).size).toBe(STEPS.length);
  });

  it("lands at rest in the scene of each tab", () => {
    STEPS.forEach((_, step) =>
      expect(storyAt(progressOf(step))).toEqual({
        step,
        isLater: false,
        travel: 0,
      }),
    );
  });

  it("only goes to a later moment where there is one", () => {
    for (let at = 0; at <= 1; at += 0.005) {
      const { step, isLater } = storyAt(at);
      if (isLater) expect(STEPS[step].then).toBeDefined();
    }
  });
});

describe("viewOf", () => {
  it.each([
    ["a wide window", 16 / 9],
    ["a square window", 1],
  ])("stays inside the room in %s", (_, ratio) => {
    STEPS.forEach((_, step) => {
      const { x, y, w, h } = viewOf(step, ratio, false);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(W + 0.001);
      expect(y + h).toBeLessThanOrEqual(H + 0.001);
    });
  });
});

it("goes from one view to the other", () => {
  const from = { x: 0, y: 0, w: 100, h: 50 };
  const to = { x: 40, y: 20, w: 50, h: 25 };
  for (const [at, view] of [
    [0, from],
    [1, to],
  ] as const) {
    const seen = between(from, to, at);
    for (const side of ["x", "y", "w", "h"] as const)
      expect(seen[side]).toBeCloseTo(view[side]);
  }
});
