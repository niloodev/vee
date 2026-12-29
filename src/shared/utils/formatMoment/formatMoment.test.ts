import { describe, expect, it } from "vitest";

import { formatMoment } from "./formatMoment";

const at = (day: number, hour: number) =>
  new Date(2026, 11, day, hour, 5).toISOString();
const now = new Date(2026, 11, 29, 18, 0);

describe("formatMoment", () => {
  it("says only the hour of today", () => {
    expect(formatMoment(at(29, 9), now)["pt-BR"]).toBe("hoje às 09:05");
  });

  it("says the day of another date", () => {
    expect(formatMoment(at(28, 9), now).en).toMatch(/^on .*28.* at 9:05/);
  });
});
