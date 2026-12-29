import { describe, expect, it } from "vitest";

import type { IGameItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import {
  defaultLibraryState,
  EMPTY_FILTERS,
} from "@/modules/library/store/librarySlice";
import type {
  LibraryBrowse,
  LibraryFilters,
} from "@/modules/library/store/librarySlice";

import { browseItems, countFilters, genresOf } from "./browseItems";

const base = itemsSeed.find((item) => item.domain === "media") as IMediaItem;
const title = (
  id: number,
  overrides: Partial<IMediaItem> = {},
): IMediaItem => ({
  ...base,
  id,
  title: `Title ${id}`,
  genres: [],
  rating: 0,
  year: 2000,
  ...overrides,
});

const all = () => true;
const ids = (
  items: IMediaItem[],
  change: Partial<LibraryBrowse> = {},
  matchesTab: Parameters<typeof browseItems>[1] = all,
) =>
  browseItems(items, matchesTab, {
    ...defaultLibraryState.library,
    ...change,
  }).visible.map((item) => item.id);
const filtered = (items: IMediaItem[], filters: Partial<LibraryFilters>) =>
  ids(items, { filters: { ...EMPTY_FILTERS, ...filters } });

describe("browseItems", () => {
  it("applies the tab", () => {
    const items = [
      title(1, { status: "backlog" }),
      title(2, { status: "dropped" }),
    ];

    expect(ids(items, {}, (item) => item.status === "dropped")).toEqual([2]);
  });

  it("finds games by their platform", () => {
    const game = itemsSeed.find((item) => item.domain === "games") as IGameItem;
    const games = [
      { ...game, id: 1, platform: "SNES" },
      { ...game, id: 2, platform: "PC" },
    ];

    expect(
      browseItems(games, all, {
        ...defaultLibraryState.library,
        query: "snes",
      }).total,
    ).toBe(1);
  });

  it("searches titles and genres, ignoring case and outer spaces", () => {
    const items = [
      title(1, { title: "The Expanse" }),
      title(2, { genres: ["Expansive"] }),
      title(3),
    ];

    expect(ids(items, { query: "  EXPANS " })).toEqual([1, 2]);
  });

  it("requires every selected genre", () => {
    const items = [
      title(1, { genres: ["Sci-Fi", "Drama"] }),
      title(2, { genres: ["Sci-Fi"] }),
    ];

    expect(filtered(items, { genres: ["Sci-Fi", "Drama"] })).toEqual([1]);
  });

  it("finds a genre in any case", () => {
    const items = [
      title(1, { genres: ["Sci-fi"] }),
      title(2, { genres: ["Sci-Fi"] }),
      title(3, { genres: ["Drama"] }),
    ];

    expect(filtered(items, { genres: ["Sci-fi"] })).toEqual([1, 2]);
  });

  it("filters by type and minimum rating", () => {
    const items = [
      title(1, { type: "Film", rating: 5 }),
      title(2, { type: "Film", rating: 2 }),
      title(3, { type: "Series", rating: 5 }),
    ];

    expect(filtered(items, { type: "Film", minRating: 3 })).toEqual([1]);
  });

  it("takes half a star in the minimum rating", () => {
    const items = [title(1, { rating: 3 }), title(2, { rating: 3.5 })];

    expect(filtered(items, { minRating: 3.5 })).toEqual([2]);
  });

  it("includes both ends of the year range and leaves out items with no year", () => {
    const items = [
      title(1, { year: 1999 }),
      title(2, { year: 2000 }),
      title(3, { year: 2005 }),
      title(4, { year: 2006 }),
      title(5, { year: undefined }),
    ];

    expect(filtered(items, { yearFrom: 2000, yearTo: 2005 })).toEqual([2, 3]);
    expect(filtered(items, { yearFrom: 2006 })).toEqual([4]);
    expect(filtered(items, { yearTo: 1999 })).toEqual([1]);
  });

  it("sorts without changing the original list", () => {
    const items = [
      title(1, { title: "B", rating: 3, year: undefined }),
      title(2, { title: "a", rating: 5, year: 1990 }),
      title(3, { title: "C", rating: 4, year: 2020 }),
    ];

    expect(ids(items, { sort: "recent" })).toEqual([1, 2, 3]);
    expect(ids(items, { sort: "rating" })).toEqual([2, 3, 1]);
    expect(ids(items, { sort: "year" })).toEqual([3, 2, 1]);
    expect(ids(items, { sort: "title" })).toEqual([2, 1, 3]);
    expect(items.map((item) => item.id)).toEqual([1, 2, 3]);
  });

  it("splits the result in pages", () => {
    const items = Array.from({ length: 5 }, (_, index) => title(index + 1));
    const browse = { ...defaultLibraryState.library, pageSize: 2, page: 3 };

    expect(browseItems(items, all, browse)).toMatchObject({
      visible: [{ id: 5 }],
      total: 5,
      page: 3,
      pageCount: 3,
      first: 5,
      last: 5,
    });
  });

  it("falls back to the last page when the result shrinks", () => {
    const browse = { ...defaultLibraryState.library, page: 9 };

    expect(browseItems([title(1)], all, browse)).toMatchObject({
      page: 1,
      first: 1,
      last: 1,
    });
    expect(browseItems([], all, browse)).toMatchObject({
      page: 1,
      pageCount: 1,
      first: 0,
      last: 0,
    });
  });
});

describe("countFilters", () => {
  it("counts each genre and each other filter once", () => {
    expect(countFilters(EMPTY_FILTERS)).toBe(0);
    expect(
      countFilters({
        genres: ["a", "b"],
        minRating: 1,
        yearFrom: 2000,
        yearTo: 2001,
        type: "Film",
      }),
    ).toBe(6);
  });
});

describe("genresOf", () => {
  it("lists each genre once, in order", () => {
    expect(
      genresOf([title(1, { genres: ["b", "a"] }), title(2, { genres: ["a"] })]),
    ).toEqual(["a", "b"]);
  });

  it("joins genres that differ only in case", () => {
    expect(
      genresOf([
        title(1, { genres: ["Sci-fi"] }),
        title(2, { genres: ["Sci-Fi", "Drama"] }),
      ]),
    ).toEqual(["Drama", "Sci-fi"]);
  });

  it("picks the same spelling whatever the order of the items", () => {
    const first = title(1, { genres: ["Sci-Fi"] });
    const second = title(2, { genres: ["Sci-fi"] });

    expect(genresOf([first, second])).toEqual(genresOf([second, first]));
  });
});
