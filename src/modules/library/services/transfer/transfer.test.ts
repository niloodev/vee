import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBackup } from "@/core/controllers/backup";
import { createItem, getItems, updateItem } from "@/core/controllers/items";
import { itemsSeed } from "@/core/models/items";
import { untranslated } from "@/shared/i18n";

import { importLibrary } from "./transfer";
import type { ImportPlan } from "./transfer.types";

vi.mock("@/core/controllers/backup", () => ({ createBackup: vi.fn() }));
vi.mock("@/core/controllers/items", () => ({
  createItem: vi.fn(),
  getItems: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(),
  getMonthMinutes: vi.fn(async () => ({ message: "", payload: 0 })),
}));

const plan: ImportPlan = {
  created: [itemsSeed[0], itemsSeed[1]],
  updated: [{ ...itemsSeed[2], id: 3, uid: "three" }],
  rejected: [],
  progress: [],
  rejectedProgress: 0,
};
const setItems = vi.fn();
const run = () => importLibrary({ plan, setItems, setMonthMinutes: vi.fn() });

beforeEach(() => {
  vi.mocked(createBackup)
    .mockReset()
    .mockResolvedValue({ message: "", payload: "path" });
  vi.mocked(createItem)
    .mockReset()
    .mockImplementation(async (item) => ({ message: "", payload: item }));
  vi.mocked(updateItem)
    .mockReset()
    .mockImplementation(async (item) => ({ message: "", payload: item }));
  vi.mocked(getItems).mockResolvedValue({ message: "", payload: [] });
  setItems.mockReset();
});

describe("importLibrary", () => {
  it("changes nothing when the backup fails", async () => {
    vi.mocked(createBackup).mockResolvedValue({
      error: untranslated("Could not find the library folder"),
    });

    expect(await run()).toMatchObject({ ok: false });
    expect(createItem).not.toHaveBeenCalled();
    expect(updateItem).not.toHaveBeenCalled();
  });

  it("stores from the oldest to the newest, then reloads", async () => {
    expect(await run()).toEqual({
      ok: true,
      report: { created: 2, updated: 1, failed: [] },
    });
    expect(
      vi.mocked(createItem).mock.calls.map(([item]) => item.title),
    ).toEqual([itemsSeed[1].title, itemsSeed[0].title]);
    expect(setItems).toHaveBeenCalled();
  });

  it("reports what could not be stored and goes on", async () => {
    vi.mocked(createItem).mockResolvedValueOnce({
      error: untranslated("Could not save the item"),
    });

    expect(await run()).toEqual({
      ok: true,
      report: {
        created: 1,
        updated: 1,
        failed: [untranslated(itemsSeed[1].title)],
      },
    });
  });
});
