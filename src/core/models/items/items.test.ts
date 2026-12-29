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
import type { IGameItem } from "./items.types";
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
  it("knows every column of the table, except the ones it stopped using", () => {
    const columns = database.sqlite.prepare("PRAGMA table_info(items)").all();
    const names = columns.map((column) => String(column.name));

    expect([...ITEM_COLUMNS, "id", "gameType", "emulator"].sort()).toEqual(
      names.sort(),
    );
  });

  it("stores and reads back both domains, newest first", async () => {
    const media = await createItem(itemsSeed[0]);
    const game = await createItem(itemsSeed.at(-1)!);

    expect(await getItems()).toEqual([game, media]);
    expect(await getItem(media.id!)).toEqual(media);
  });

  it("keeps half a star in a column of whole numbers", async () => {
    const { id } = await createItem({ ...itemsSeed[0], rating: 3.5 });

    expect(await getItem(id!)).toMatchObject({ rating: 3.5 });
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

describe("migration 15", () => {
  const ROM = "D:\\My ROMs\\a.sfc";
  const DEFAULT = "C:\\RetroArch\\retroarch.exe";

  const migrate = async (
    game: { rom?: string; emulator?: string; args?: string; type?: string },
    account?: { emulator: string; args: string },
  ) => {
    const migrations = readMigrations();
    const old = createMemoryDatabase(migrations.slice(0, 14));
    if (account)
      old.sqlite
        .prepare(
          "INSERT INTO account (id, username, displayName, emulator, emulatorArgs) VALUES (1, 'a', 'A', ?, ?)",
        )
        .run(account.emulator, account.args);
    old.sqlite
      .prepare(
        "INSERT INTO items (uid, domain, title, gameType, launcher, emulator, launcherArgs, launcherTrusted) VALUES ('u', 'games', 'A', ?, ?, ?, ?, 1)",
      )
      .run(
        game.type ?? "Emulated",
        game.rom ?? null,
        game.emulator ?? null,
        game.args ?? null,
      );

    old.sqlite.exec(migrations[14]);

    state.database = old;
    const [item] = await getItems();
    return item as IGameItem;
  };

  it.each([
    ["", `"${ROM}"`],
    ["-f", `-f "${ROM}"`],
    ['-L "my core.dll" "{rom}"', `-L "my core.dll" "${ROM}"`],
    ["{rom} -f", `"${ROM}" -f`],
    ["--rom={rom}", `--rom="${ROM}"`],
    ['"--rom={rom}" -f', `"--rom=${ROM}" -f`],
  ])("puts the ROM in the arguments %s", async (args, launcherArgs) => {
    expect(
      await migrate({ rom: ROM, emulator: "C:\\mgba.exe", args }),
    ).toMatchObject({
      launcher: "C:\\mgba.exe",
      launcherArgs,
      launcherTrusted: true,
    });
  });

  it("uses the emulator of Settings in a game with none of its own", async () => {
    const account = { emulator: DEFAULT, args: '-L core.dll "{rom}"' };

    expect(await migrate({ rom: ROM }, account)).toMatchObject({
      launcher: DEFAULT,
      launcherArgs: `-L core.dll "${ROM}"`,
    });
  });

  it("does not make a game with no ROM look ready", async () => {
    const account = { emulator: DEFAULT, args: '"{rom}"' };

    expect(await migrate({}, account)).toMatchObject({
      launcher: "",
      launcherArgs: "",
    });
  });

  it("keeps the emulator of a game whose ROM was never chosen", async () => {
    expect(
      await migrate({ emulator: "C:\\mgba.exe", args: '-f "{rom}"' }),
    ).toMatchObject({ launcher: "C:\\mgba.exe", launcherArgs: "-f" });
  });

  it("keeps the ROM when there is no emulator at all", async () => {
    expect(await migrate({ rom: ROM })).toMatchObject({
      launcher: "",
      launcherArgs: `"${ROM}"`,
    });
  });

  it("does not touch the other games", async () => {
    const account = { emulator: DEFAULT, args: "" };

    expect(
      await migrate({ type: "Native", rom: "D:\\a.exe", args: "-w" }, account),
    ).toMatchObject({ launcher: "D:\\a.exe", launcherArgs: "-w" });
  });
});
