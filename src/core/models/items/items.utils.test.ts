import { describe, expect, it } from "vitest";

import { itemsSeed } from "./items.seed";
import type { IItem, ItemRow } from "./items.types";
import { ITEM_COLUMNS, toItem, toRowValues } from "./items.utils";

const toRow = (item: IItem, id = 1) => {
  const values = toRowValues(item);
  const entries = ITEM_COLUMNS.map((column, index) => [column, values[index]]);
  const row: ItemRow = { id, ...Object.fromEntries(entries) };
  return row;
};

const commonFields = {
  id: 7,
  uid: "a-uid",
  rating: 3,
  year: 1999,
  genres: ["Genre A", "Genre B"],
  notes: "some notes",
  cover: "cover.png",
  banner: "banner.png",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-02-02T00:00:00.000Z",
};

const fullMedia: IItem = {
  ...commonFields,
  domain: "media",
  title: "Full media",
  type: "Podcast",
  status: "archived",
  prevStatus: "dropped",
  value: 11,
  total: 22,
  unit: "videos",
  epMinute: 33,
  epDuration: 44,
  subtitle: "a subtitle",
  synopsis: "a synopsis",
};

const fullGame: IItem = {
  ...commonFields,
  domain: "games",
  title: "Full game",
  status: "archived",
  prevStatus: "installed",
  platform: "SNES",
  developer: "a developer",
  publisher: "a publisher",
  playtime: 55,
  lastPlayed: "yesterday",
  installSize: 66,
  installDir: "a directory",
  launcher: "a launcher",
  launcherArgs: "some args",
  launcherTrusted: true,
  icon: "icon.png",
  color: "#a06bff",
  description: "a description",
};

describe("items.utils", () => {
  it.each([fullMedia, fullGame])(
    "keeps every field of a complete item: $title",
    (item) => {
      const row = toRow(item, 7);

      expect(toItem(row)).toEqual(item);
    },
  );

  it("fills every column between the two complete items", () => {
    const media = toRow(fullMedia);
    const game = toRow(fullGame);

    for (const column of ITEM_COLUMNS) {
      expect(media[column] ?? game[column], column).not.toBeNull();
    }
  });

  it("produces one value per column", () => {
    for (const item of itemsSeed) {
      expect(toRowValues(item)).toHaveLength(ITEM_COLUMNS.length);
    }
  });

  it.each(itemsSeed.map((item) => [item.title, item] as const))(
    "survives the round trip to a row: %s",
    (_title, seed) => {
      const item = { ...seed, uid: "a-uid" };
      expect(toItem(toRow(item, 7))).toEqual({ ...item, id: 7 });
    },
  );

  it("leaves the columns of the other domain empty", () => {
    const media = itemsSeed.find((item) => item.domain === "media")!;
    const game = itemsSeed.find((item) => item.domain === "games")!;

    expect(toRow(media).platform).toBeNull();
    expect(toRow(game).type).toBeNull();
  });

  it("reads a value out of its list as the first state of an item", () => {
    const odd = { type: "?", status: "?", unit: "?", prevStatus: "?" };

    expect(toItem({ ...toRow(fullMedia), ...odd })).toMatchObject({
      type: "Series",
      status: "backlog",
      unit: "eps",
      prevStatus: undefined,
    });
    expect(toItem({ ...toRow(fullGame), ...odd })).toMatchObject({
      status: "installed",
      prevStatus: undefined,
    });
  });

  it.each([null, 7.5, Number.POSITIVE_INFINITY])(
    "reads a rating of %s as none",
    (rating) => {
      const row = { ...toRow(fullGame), rating: rating as number };

      expect(toItem(row).rating).toBe(0);
    },
  );

  it("falls back to no genres when the stored JSON is broken", () => {
    const row = toRow(itemsSeed[0]);

    expect(toItem({ ...row, genres: "not json" }).genres).toEqual([]);
    expect(toItem({ ...row, genres: "{}" }).genres).toEqual([]);
    expect(toItem({ ...row, genres: '[1, "Drama", null]' }).genres).toEqual([
      "Drama",
    ]);
  });
});
