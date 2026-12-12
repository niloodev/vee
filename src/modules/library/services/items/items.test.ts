import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/items";
import type { IItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";

import {
  addItem,
  addSampleItems,
  changeItem,
  deleteLibraryItem,
} from "./items";

vi.mock("@/core/controllers/items", () => ({
  clearItems: vi.fn(),
  createItem: vi.fn(),
  deleteItem: vi.fn(),
  getItem: vi.fn(),
  getItems: vi.fn(),
  updateItem: vi.fn(),
}));

const item = { ...itemsSeed[0], id: 1, uid: "u" } as IMediaItem;
const saved = (payload: IItem) => ({ message: "", payload });
const failure = { error: "Could not save the item" } as const;
const upsertItem = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
});

describe("library item services", () => {
  it("adds the stored item to the library", async () => {
    vi.mocked(controllers.createItem).mockResolvedValue(saved(item));

    expect(await addItem({ item, upsertItem })).toEqual({ ok: true, item });
    expect(upsertItem).toHaveBeenCalledWith(item);
  });

  it("does not show an item that was not stored", async () => {
    vi.mocked(controllers.createItem).mockResolvedValue(failure);

    expect(await addItem({ item, upsertItem })).toMatchObject({ ok: false });
    expect(upsertItem).not.toHaveBeenCalled();
  });

  it("shows a change before it is stored", async () => {
    vi.mocked(controllers.updateItem).mockResolvedValue(saved(item));

    const pending = changeItem({ item: { ...item, rating: 1 }, upsertItem });

    expect(upsertItem).toHaveBeenCalledWith(
      expect.objectContaining({ rating: 1 }),
    );
    expect(await pending).toMatchObject({ ok: true });
  });

  it("goes back to the stored item when a change fails", async () => {
    vi.mocked(controllers.updateItem).mockResolvedValue(failure);
    vi.mocked(controllers.getItem).mockResolvedValue(saved(item));

    const result = await changeItem({
      item: { ...item, rating: 1 },
      upsertItem,
    });

    expect(result).toEqual({ ok: false, error: failure.error });
    expect(upsertItem).toHaveBeenLastCalledWith(item);
  });

  it("stores changes in the order they were made", async () => {
    const finished: number[] = [];
    vi.mocked(controllers.updateItem).mockImplementation(async (next) => {
      if (next.rating === 1) await new Promise((done) => setTimeout(done, 20));
      finished.push(next.rating);
      return saved(next);
    });

    await Promise.all(
      [1, 2].map((rating) =>
        changeItem({ item: { ...item, rating }, upsertItem }),
      ),
    );

    expect(finished).toEqual([1, 2]);
  });

  it("keeps an item that could not be deleted", async () => {
    const removeItem = vi.fn();
    vi.mocked(controllers.deleteItem).mockResolvedValue({
      error: "Could not delete the item",
    });

    expect(await deleteLibraryItem({ id: 1, removeItem })).toMatchObject({
      ok: false,
    });
    expect(removeItem).not.toHaveBeenCalled();
  });

  it("stops the samples at the first failure", async () => {
    vi.mocked(controllers.createItem).mockResolvedValue(failure);

    expect(await addSampleItems({ setItems: vi.fn() })).toMatchObject({
      ok: false,
    });
    expect(controllers.createItem).toHaveBeenCalledTimes(1);
  });
});
