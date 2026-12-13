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
    ['{"items":[],"version":2}', "newer version"],
  ])("explains why it refuses %s", (text, reason) => {
    expect(parseLibraryFile(text)).toMatchObject({
      ok: false,
      error: { en: expect.stringContaining(reason) },
    });
  });
});
