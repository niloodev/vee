import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/items";
import { createBackup } from "@/core/controllers/backup";
import { clearProgress } from "@/core/controllers/progress";
import type { IItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { untranslated } from "@/shared/i18n";

import {
  addItem,
  addSampleItems,
  afterAllSaved,
  asWhole,
  changeItem,
  clearLibrary,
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

vi.mock("@/core/controllers/backup", () => ({ createBackup: vi.fn() }));
vi.mock("@/core/controllers/progress", () => ({ clearProgress: vi.fn() }));

const item = { ...itemsSeed[0], id: 1, uid: "u" } as IMediaItem;
const saved = (payload: IItem) => ({ message: "", payload });
const failure = { error: untranslated("Could not save the item") } as const;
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

  it("applies changes made at the same time one over the other", async () => {
    let stored: IItem = item;
    vi.mocked(controllers.getItem).mockImplementation(async () =>
      saved(stored),
    );
    vi.mocked(controllers.updateItem).mockImplementation(async (next) => {
      await new Promise((done) => setTimeout(done, 5));
      stored = next;
      return saved(next);
    });
    const change = (update: Partial<IMediaItem>) =>
      changeItem({
        id: 1,
        change: (current) => ({ ...current, ...update }) as IItem,
        upsertItem,
      });

    await Promise.all([change({ rating: 1 }), change({ notes: "both" })]);

    expect(stored).toMatchObject({ rating: 1, notes: "both" });
    expect(upsertItem).toHaveBeenLastCalledWith(stored);
  });

  it("closes the app only after a long work that began while it waited for another", async () => {
    const order: string[] = [];
    const work = (name: string) => {
      let finish = () => {};
      void asWhole(async () => {
        await new Promise<void>((done) => (finish = done));
        order.push(name);
      });
      return () => finish();
    };
    const finishFirst = work("first");
    const closed = afterAllSaved(async () => order.push("close"));
    const finishSecond = work("second");

    finishFirst();
    await new Promise((done) => setTimeout(done, 5));
    finishSecond();
    await closed;

    expect(order).toEqual(["first", "second", "close"]);
  });

  it("shows nothing new when a change fails", async () => {
    vi.mocked(controllers.getItem).mockResolvedValue(saved(item));
    vi.mocked(controllers.updateItem).mockResolvedValue(failure);

    const result = await changeItem({
      id: 1,
      change: (current) => ({ ...current, rating: 1 }),
      upsertItem,
    });

    expect(result).toEqual({ ok: false, error: failure.error });
    expect(upsertItem).not.toHaveBeenCalled();
  });

  it("does not bring back an item that was deleted meanwhile", async () => {
    vi.mocked(controllers.getItem).mockResolvedValue({
      error: untranslated("Item not found"),
    });

    expect(
      await changeItem({ id: 1, change: (current) => current, upsertItem }),
    ).toMatchObject({ ok: false });
    expect(controllers.updateItem).not.toHaveBeenCalled();
    expect(upsertItem).not.toHaveBeenCalled();
  });

  it("clears nothing when the backup fails", async () => {
    vi.mocked(createBackup).mockResolvedValue({
      error: untranslated("Could not find the library folder"),
    });

    expect(
      await clearLibrary({ setItems: vi.fn(), setMonthMinutes: vi.fn() }),
    ).toMatchObject({ ok: false });
    expect(controllers.clearItems).not.toHaveBeenCalled();
  });

  it("clears the items and the history after the backup", async () => {
    const setItems = vi.fn();
    const setMonthMinutes = vi.fn();
    const done = { message: "", payload: null };
    vi.mocked(createBackup).mockResolvedValue({ message: "", payload: "p" });
    vi.mocked(controllers.clearItems).mockResolvedValue(done);
    vi.mocked(clearProgress).mockResolvedValue(done);

    expect(await clearLibrary({ setItems, setMonthMinutes })).toEqual({
      ok: true,
    });
    expect(setItems).toHaveBeenCalledWith([]);
    expect(setMonthMinutes).toHaveBeenCalledWith(0);
  });

  it("keeps an item that could not be deleted", async () => {
    const removeItem = vi.fn();
    vi.mocked(controllers.deleteItem).mockResolvedValue({
      error: untranslated("Could not delete the item"),
    });

    expect(await deleteLibraryItem({ id: 1, removeItem })).toMatchObject({
      ok: false,
    });
    expect(removeItem).not.toHaveBeenCalled();
  });

  it("leaves out the samples the person already has", async () => {
    vi.mocked(controllers.createItem).mockImplementation(async (created) =>
      saved(created),
    );
    vi.mocked(controllers.getItems).mockResolvedValue({
      message: "",
      payload: [],
    });
    const mine = { ...item, title: itemsSeed[0].title.toUpperCase() };

    await addSampleItems({ current: [mine], setItems: vi.fn() });

    const created = vi
      .mocked(controllers.createItem)
      .mock.calls.map(([sample]) => sample.title);
    expect(created).toEqual(itemsSeed.slice(1).map(({ title }) => title));
  });

  it("stops the samples at the first failure and shows what was stored", async () => {
    vi.mocked(controllers.getItems).mockResolvedValue({
      message: "",
      payload: [],
    });
    vi.mocked(controllers.createItem).mockResolvedValue(failure);

    expect(await addSampleItems({ setItems: vi.fn() })).toMatchObject({
      ok: false,
    });
    expect(controllers.createItem).toHaveBeenCalledTimes(1);
  });
});
