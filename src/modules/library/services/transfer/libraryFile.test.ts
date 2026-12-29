import { describe, expect, it } from "vitest";

import type { IGameItem, IItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";

import { buildLibraryFile, parseLibraryFile, planImport } from "./libraryFile";

const library: IItem[] = itemsSeed.map((item, index) => ({
  ...item,
  id: index + 1,
  uid: `uid-${index + 1}`,
}));
const entry = {
  uid: "log",
  itemUid: "uid-1",
  minutes: 30,
  loggedAt: "2026-12-01T10:00:00.000Z",
};
const plan = (items: unknown[], current: IItem[] = library) =>
  planImport({ items, progress: [] }, current);

describe("library file", () => {
  it("brings everything back into an empty library", () => {
    const text = buildLibraryFile(library, [entry], "2026-12-12T00:00:00.000Z");
    const file = parseLibraryFile(text);
    if (!file.ok) throw new Error(file.error.en);

    const result = planImport(file, []);

    expect(result.created).toEqual(
      library.map((item) =>
        expect.objectContaining({ ...item, id: undefined }),
      ),
    );
    expect(result).toMatchObject({
      updated: [],
      rejected: [],
      progress: [entry],
    });
  });

  it("asks for a newer Vee only when there are half stars", () => {
    const versionOf = (items: IItem[]) =>
      JSON.parse(buildLibraryFile(items, [], "2026-12-29")).version;
    const half = [{ ...library[0], rating: 3.5 }, ...library.slice(1)];

    expect(versionOf(library)).toBe(2);
    expect(versionOf(half)).toBe(3);

    const file = parseLibraryFile(buildLibraryFile(half, [], "2026-12-29"));
    if (!file.ok) throw new Error(file.error.en);
    expect(planImport(file, []).created[0]).toMatchObject({ rating: 3.5 });
  });

  it("updates instead of duplicating when imported again", () => {
    const { created, updated } = plan(library.map((i) => ({ ...i, id: 99 })));

    expect(created).toEqual([]);
    expect(updated.map((item) => item.id)).toEqual(library.map((i) => i.id));
  });

  it("recognizes items of an old export, which has no uid", () => {
    const old = { ...library[0], uid: undefined, rating: 1 };

    expect(plan([old]).updated).toEqual([
      expect.objectContaining({ id: 1, uid: "uid-1", rating: 1 }),
    ]);
    expect(plan([{ ...old, year: 1900 }]).created).toHaveLength(1);
  });

  it("keeps one copy of an item repeated in the file", () => {
    const old = { ...library[0], uid: undefined, title: "New one" };

    expect(plan([old, { ...old, rating: 2 }]).created).toEqual([
      expect.objectContaining({ title: "New one", rating: 2 }),
    ]);
  });

  it("names what it cannot read", () => {
    const { created, updated, rejected } = plan([
      { ...library[0], cover: "https://example.com/a.png" },
      { domain: "media" },
      null,
      library[1],
    ]);

    expect(rejected.map(({ en }) => en)).toEqual([
      library[0].title,
      "Item 2, with no title",
      "Item 3, with no title",
    ]);
    expect([created.length, updated.length]).toEqual([0, 1]);
  });

  it("accepts games from before they had a color, and refuses a broken one", () => {
    const { color, ...old } = library.find(
      (item) => item.domain === "games",
    ) as IGameItem;

    expect(color).toBe("");
    expect(plan([old]).updated).toEqual([
      expect.objectContaining({ color: "" }),
    ]);
    expect(plan([{ ...old, color: "red; x" }]).rejected).toHaveLength(1);
  });

  it("brings an emulated game of an older file as a common one, to be confirmed", () => {
    const { uid, ...game } = library.find((item) => item.domain === "games")!;
    const old = {
      ...game,
      title: "Old one",
      gameType: "Emulated",
      launcher: "D:\\a.sfc",
      emulator: "C:\\mgba.exe",
      launcherTrusted: true,
    };

    expect(uid).toBeDefined();
    expect(plan([old]).created).toEqual([
      expect.objectContaining({
        launcher: "C:\\mgba.exe",
        launcherArgs: '"D:\\a.sfc"',
        launcherTrusted: false,
      }),
    ]);
  });

  describe("an emulated game of an older file, over the one it became", () => {
    const game = library.find((item) => item.domain === "games") as IGameItem;
    const became: IGameItem = {
      ...game,
      launcher: "C:\\retroarch.exe",
      launcherArgs: '-L core.dll "D:\\a.sfc"',
      launcherTrusted: true,
    };
    const old = {
      ...game,
      gameType: "Emulated",
      launcher: "D:\\a.sfc",
      emulator: "",
      launcherArgs: "",
    };
    const updated = (change: object) =>
      planImport({ items: [{ ...old, ...change }], progress: [] }, [became])
        .updated[0];

    it.each([
      ["the emulator", {}],
      ["the arguments", { emulator: "C:\\retroarch.exe" }],
    ])("keeps %s that came from Settings", (_name, change) => {
      expect(updated(change)).toEqual(
        expect.objectContaining({
          launcher: became.launcher,
          launcherArgs: became.launcherArgs,
          launcherTrusted: true,
        }),
      );
    });

    it("follows a file that tells the whole command, and asks again", () => {
      expect(updated({ emulator: "C:\\mgba.exe", launcherArgs: "-f" })).toEqual(
        expect.objectContaining({
          launcher: "C:\\mgba.exe",
          launcherArgs: '-f "D:\\a.sfc"',
          launcherTrusted: false,
        }),
      );
    });
  });

  it("keeps the same game of two platforms apart when there is no uid", () => {
    const game = library.find((item) => item.domain === "games") as IGameItem;
    const old = { ...game, uid: undefined, title: "Both" };

    expect(
      plan([
        { ...old, platform: "PC" },
        { ...old, platform: "SNES" },
      ]).created,
    ).toHaveLength(2);
  });

  it("counts broken history entries", () => {
    const result = planImport(
      { items: [], progress: [entry, { ...entry, uid: undefined }, 3] },
      [],
    );

    expect(result.progress).toEqual([entry]);
    expect(result.rejectedProgress).toBe(2);
  });

  it.each([
    ["not json", "not valid JSON"],
    ["[]", "not a Vee export"],
    ['{"items":3}', "not a Vee export"],
    ['{"items":[],"version":4}', "newer version"],
  ])("explains why it refuses %s", (text, reason) => {
    expect(parseLibraryFile(text)).toMatchObject({
      ok: false,
      error: { en: expect.stringContaining(reason) },
    });
  });
});
