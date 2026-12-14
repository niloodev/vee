import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/items";
import type { IItem } from "@/core/models/items";

import {
  clearItems,
  createItem,
  deleteItem,
  getItem,
  getItems,
  updateItem,
} from "./items";
import { itemErrors } from "./items.errors";

vi.mock("@/core/models/items", async (importOriginal) => ({
  ...(await importOriginal<typeof models>()),
  clearItems: vi.fn(),
  createItem: vi.fn(),
  deleteItem: vi.fn(),
  getItem: vi.fn(),
  getItems: vi.fn(),
  updateItem: vi.fn(),
}));

const item: IItem = { ...models.itemsSeed[0], id: 1 };
const invalidItem: IItem = { ...item, title: "" };
const failure = new Error("database is locked");

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("items controller", () => {
  it("returns the items in the envelope", async () => {
    vi.mocked(models.getItems).mockResolvedValue([item]);

    expect(await getItems()).toMatchObject({ payload: [item] });
  });

  it("returns a single item", async () => {
    vi.mocked(models.getItem).mockResolvedValue(item);

    expect(await getItem(1)).toMatchObject({ payload: item });
  });

  it("reports a missing item", async () => {
    vi.mocked(models.getItem).mockResolvedValue(null);

    expect(await getItem(99)).toEqual({ error: itemErrors.itemNotFound });
  });

  it("creates and updates valid items", async () => {
    vi.mocked(models.createItem).mockResolvedValue(item);
    vi.mocked(models.updateItem).mockResolvedValue(item);

    expect(await createItem(item)).toMatchObject({ payload: item });
    expect(await updateItem(item)).toMatchObject({ payload: item });
  });

  it("rejects invalid items before reaching the model", async () => {
    expect(await createItem(invalidItem)).toEqual({
      error: itemErrors.itemNotValid,
    });
    expect(await updateItem(invalidItem)).toEqual({
      error: itemErrors.itemNotValid,
    });
    expect(models.createItem).not.toHaveBeenCalled();
    expect(models.updateItem).not.toHaveBeenCalled();
  });

  it.each([
    ["an external cover", { cover: "https://example.com/a.png" }],
    ["an SVG cover", { cover: "data:image/svg+xml;base64,AAAA" }],
    ["an external wide cover", { banner: "https://example.com/a.png" }],
    ["an SVG wide cover", { banner: "data:image/svg+xml;base64,AAAA" }],
    ["a blank title", { title: "   " }],
    ["a negative progress", { value: -1 }],
    ["a fractional year", { year: 2000.5 }],
  ])("rejects %s", async (_name, change) => {
    expect(await createItem({ ...item, ...change } as IItem)).toEqual({
      error: itemErrors.itemNotValid,
    });
  });

  it("accepts an embedded cover", async () => {
    vi.mocked(models.createItem).mockResolvedValue(item);
    const cover = "data:image/webp;base64,AAAA";

    await createItem({ ...item, cover });

    expect(models.createItem).toHaveBeenCalledWith(
      expect.objectContaining({ cover }),
    );
  });

  it("returns the id of a deleted item", async () => {
    vi.mocked(models.deleteItem).mockResolvedValue();

    expect(await deleteItem(1)).toMatchObject({ payload: 1 });
  });

  it("translates model failures into catalog errors", async () => {
    vi.mocked(models.getItems).mockRejectedValue(failure);
    vi.mocked(models.getItem).mockRejectedValue(failure);
    vi.mocked(models.createItem).mockRejectedValue(failure);
    vi.mocked(models.updateItem).mockRejectedValue(failure);
    vi.mocked(models.deleteItem).mockRejectedValue(failure);
    vi.mocked(models.clearItems).mockRejectedValue(failure);

    expect(await getItems()).toEqual({ error: itemErrors.itemsNotLoaded });
    expect(await getItem(1)).toEqual({ error: itemErrors.itemsNotLoaded });
    expect(await createItem(item)).toEqual({ error: itemErrors.itemNotSaved });
    expect(await updateItem(item)).toEqual({ error: itemErrors.itemNotSaved });
    expect(await deleteItem(1)).toEqual({ error: itemErrors.itemNotDeleted });
    expect(await clearItems()).toEqual({ error: itemErrors.itemsNotCleared });
  });
});
