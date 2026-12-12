import { describe, expect, it } from "vitest";

import { itemsSeed } from "./items.seed";
import type { IItem, ItemRow } from "./items.types";
import { ITEM_COLUMNS, toItem, toRowValues } from "./items.utils";

const toRow = (item: IItem, id = 1): ItemRow => {
  const values = toRowValues(item);
  const columns = Object.fromEntries(
    ITEM_COLUMNS.map((column, index) => [column, values[index]]),
  );
  return { id, ...columns } as unknown as ItemRow;
};

describe("items.utils", () => {
  it("produces one value per column", () => {
    for (const item of itemsSeed) {
      expect(toRowValues(item)).toHaveLength(ITEM_COLUMNS.length);
    }
  });

  it.each(itemsSeed.map((item) => [item.title, item] as const))(
    "survives the round trip to a row: %s",
    (_title, item) => {
      expect(toItem(toRow(item, 7))).toEqual({ ...item, id: 7 });
    },
  );

  it("leaves the columns of the other domain empty", () => {
    const media = itemsSeed.find((item) => item.domain === "media")!;
    const game = itemsSeed.find((item) => item.domain === "games")!;

    expect(toRow(media).gameType).toBeNull();
    expect(toRow(game).type).toBeNull();
  });

  it("falls back to no genres when the stored JSON is broken", () => {
    const row = toRow(itemsSeed[0]);

    expect(toItem({ ...row, genres: "not json" }).genres).toEqual([]);
    expect(toItem({ ...row, genres: "{}" }).genres).toEqual([]);
  });
});
