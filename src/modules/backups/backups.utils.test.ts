import { describe, expect, it } from "vitest";

import { isCopyDue } from "./backups.utils";

const now = new Date(2026, 11, 29, 8, 0);
const at = (day: number, hour: number) =>
  new Date(2026, 11, day, hour).toISOString();

describe("isCopyDue", () => {
  it("asks for the first copy", () => {
    expect(isCopyDue({ lastCopyAt: null }, now)).toBe(true);
  });

  it("asks for one a day, even with less than 24 hours in between", () => {
    expect(isCopyDue({ lastCopyAt: at(28, 23) }, now)).toBe(true);
    expect(isCopyDue({ lastCopyAt: at(29, 1) }, now)).toBe(false);
  });
});
