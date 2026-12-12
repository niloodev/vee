// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryDatabase } from "@/core/services/database/testing/memoryDatabase";

import {
  addProgress,
  clearProgress,
  getProgress,
  sumMinutesSince,
} from "./progress";

const state = vi.hoisted(() => ({ database: {} as object }));

vi.mock("@/core/services/database", () => ({
  getDatabase: async () => state.database,
}));

beforeEach(() => {
  state.database = createMemoryDatabase();
});

const entry = (minutes: number, loggedAt: string, uid?: string) => ({
  itemUid: "item",
  minutes,
  loggedAt,
  uid,
});

describe("progress model on the real schema", () => {
  it("sums from the given moment on, taking steps back into account", async () => {
    await addProgress(entry(100, "2026-11-30T23:59:59.999Z"));
    await addProgress(entry(50, "2026-12-01T00:00:00.000Z"));
    await addProgress(entry(-20, "2026-12-05T10:00:00.000Z"));

    expect(await sumMinutesSince("2026-12-01T00:00:00.000Z")).toBe(30);
    expect(await sumMinutesSince("2027-01-01T00:00:00.000Z")).toBe(0);
  });

  it("stores each entry once", async () => {
    await addProgress(entry(10, "2026-12-01T00:00:00.000Z", "same"));
    await addProgress(entry(10, "2026-12-01T00:00:00.000Z", "same"));

    expect(await getProgress()).toEqual([
      entry(10, "2026-12-01T00:00:00.000Z", "same"),
    ]);
  });

  it("identifies and dates new entries, and clears them", async () => {
    const created = await addProgress({ itemUid: "item", minutes: 5 });

    expect(created.uid).toBeTruthy();
    expect(Date.parse(created.loggedAt!)).not.toBeNaN();

    await clearProgress();
    expect(await getProgress()).toEqual([]);
  });
});
