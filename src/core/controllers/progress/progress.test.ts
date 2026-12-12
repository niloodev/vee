import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/progress";

import {
  addProgress,
  clearProgress,
  getMonthMinutes,
  getProgress,
} from "./progress";
import { progressErrors } from "./progress.errors";

vi.mock("@/core/models/progress", async (importOriginal) => ({
  ...(await importOriginal<typeof models>()),
  addProgress: vi.fn(),
  clearProgress: vi.fn(),
  getProgress: vi.fn(),
  sumMinutesSince: vi.fn(),
}));

const entry = { itemUid: "item", minutes: 10 };
const failure = new Error("database is locked");

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("progress controller", () => {
  it("counts from the first local day of the month", async () => {
    vi.mocked(models.sumMinutesSince).mockResolvedValue(90);

    const result = await getMonthMinutes(new Date(2026, 11, 20, 15, 30));

    expect(result).toMatchObject({ payload: 90 });
    expect(models.sumMinutesSince).toHaveBeenCalledWith(
      new Date(2026, 11, 1).toISOString(),
    );
  });

  it("never shows negative time", async () => {
    vi.mocked(models.sumMinutesSince).mockResolvedValue(-30);

    expect(await getMonthMinutes()).toMatchObject({ payload: 0 });
  });

  it("rejects invalid entries before reaching the model", async () => {
    for (const invalid of [
      { ...entry, itemUid: "" },
      { ...entry, minutes: 1.5 },
      { ...entry, loggedAt: "yesterday" },
    ]) {
      expect(await addProgress(invalid)).toEqual({
        error: progressErrors.progressNotValid,
      });
    }
    expect(models.addProgress).not.toHaveBeenCalled();
  });

  it("translates model failures into catalog errors", async () => {
    vi.mocked(models.addProgress).mockRejectedValue(failure);
    vi.mocked(models.clearProgress).mockRejectedValue(failure);
    vi.mocked(models.getProgress).mockRejectedValue(failure);
    vi.mocked(models.sumMinutesSince).mockRejectedValue(failure);

    expect(await addProgress(entry)).toEqual({
      error: progressErrors.progressNotSaved,
    });
    expect(await clearProgress()).toEqual({
      error: progressErrors.progressNotCleared,
    });
    expect(await getProgress()).toEqual({
      error: progressErrors.progressNotLoaded,
    });
    expect(await getMonthMinutes()).toEqual({
      error: progressErrors.progressNotLoaded,
    });
  });
});
