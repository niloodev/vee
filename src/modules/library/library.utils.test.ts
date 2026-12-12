import { describe, expect, it } from "vitest";

import { formatLastPlayed } from "./library.utils";

const now = new Date(2026, 11, 12, 9, 0);
const at = (day: number, hour = 23) =>
  new Date(2026, 11, day, hour).toISOString();

describe("formatLastPlayed", () => {
  it.each([
    [at(12, 1), "today"],
    [at(11), "yesterday"],
    [at(2), "10 days ago"],
    [new Date(2026, 9, 5).toISOString(), "Oct 5, 2026"],
    ["2 days ago", "2 days ago"],
  ])("describes %s", (lastPlayed, text) => {
    expect(formatLastPlayed(lastPlayed, now)).toBe(text);
  });
});
