// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createMemoryDatabase,
  readMigrations,
} from "@/core/services/database/testing/memoryDatabase";

import {
  clearItems,
  createItem,
  deleteItem,
  getItem,
  getItems,
  updateItem,
} from "./items";
import { itemsSeed } from "./items.seed";
import { ITEM_COLUMNS } from "./items.utils";

const state = vi.hoisted(() => ({ database: {} as object }));

vi.mock("@/core/services/database", () => ({
  getDatabase: async () => state.database,
}));

let database: ReturnType<typeof createMemoryDatabase>;

beforeEach(() => {
  database = createMemoryDatabase();
  state.database = database;
});

describe("items model on the real schema", () => {
  it("knows every column of the table", () => {
    const columns = database.sqlite.prepare("PRAGMA table_info(items)").all();
    const names = columns.map((column) => String(column.name));

    expect([...ITEM_COLUMNS, "id"].sort()).toEqual(names.sort());
  });

  it("stores and reads back both domains, newest first", async () => {
    const media = await createItem(itemsSeed[0]);
    const game = await createItem(itemsSeed.at(-1)!);

    expect(await getItems()).toEqual([game, media]);
    expect(await getItem(media.id!)).toEqual(media);
  });

  it("gives each item an identity and dates", async () => {
    const first = await createItem(itemsSeed[0]);
    const second = await createItem(itemsSeed[0]);

    expect(first.uid).toBeTruthy();
    expect(first.uid).not.toBe(second.uid);
    expect(first.createdAt).toBe(first.updatedAt);
  });

  it("updates only the given item", async () => {
    const first = await createItem(itemsSeed[0]);
    const second = await createItem(itemsSeed[1]);

    const updated = await updateItem({ ...first, title: "Renamed" });

    expect(await getItem(first.id!)).toEqual(updated);
    expect(updated).toMatchObject({ title: "Renamed", uid: first.uid });
    expect(await getItem(second.id!)).toEqual(second);
  });

  it("refuses to update what is not stored", async () => {
    const item = await createItem(itemsSeed[0]);

    await expect(updateItem(itemsSeed[0])).rejects.toThrow("required");
    await expect(updateItem({ ...item, id: 99 })).rejects.toThrow("not exist");
  });

  it("deletes one item or all of them", async () => {
    const first = await createItem(itemsSeed[0]);
    await createItem(itemsSeed[1]);
    await createItem(itemsSeed[2]);

    await deleteItem(first.id!);
    expect(await getItem(first.id!)).toBeNull();
    expect(await getItems()).toHaveLength(2);

    await clearItems();
    expect(await getItems()).toEqual([]);
  });
});

describe("migration 4", () => {
  it("gives a different uid to each existing item and keeps its data", () => {
    const migrations = readMigrations();
    const old = createMemoryDatabase(migrations.slice(0, 3));
    old.sqlite.exec(
      "INSERT INTO items (domain, title) VALUES ('media', 'One'), ('games', 'Two')",
    );

    old.sqlite.exec(migrations[3]);

    const rows = old.sqlite.prepare("SELECT title, uid FROM items").all();
    expect(rows.map((row) => row.title)).toEqual(["One", "Two"]);
    expect(new Set(rows.map((row) => row.uid)).size).toBe(2);
    expect(rows.every((row) => String(row.uid).length === 32)).toBe(true);
  });
});
