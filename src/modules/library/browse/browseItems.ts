import type { IItem } from "@/core/models/items";
import { typeOf } from "@/modules/library/library.utils";
import type {
  LibraryBrowse,
  LibraryFilters,
  LibrarySort,
} from "@/modules/library/store/librarySlice";

const SORTERS: Record<LibrarySort, ((a: IItem, b: IItem) => number) | null> = {
  recent: null,
  rating: (a, b) => b.rating - a.rating,
  year: (a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity),
  title: (a, b) => a.title.localeCompare(b.title),
};

const matchesQuery = (item: IItem, query: string) => {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  return [item.title, ...item.genres].some((text) =>
    text.toLowerCase().includes(term),
  );
};

/** Genres that differ only in case are the same genre. */
export const genreKey = (genre: string) => genre.toLocaleLowerCase();

const hasGenre = (item: IItem, genre: string) =>
  item.genres.some((tagged) => genreKey(tagged) === genreKey(genre));

const matchesFilters = (item: IItem, filters: LibraryFilters) =>
  filters.genres.every((genre) => hasGenre(item, genre)) &&
  item.rating >= filters.minRating &&
  (filters.yearFrom === null ||
    (item.year !== undefined && item.year >= filters.yearFrom)) &&
  (filters.yearTo === null ||
    (item.year !== undefined && item.year <= filters.yearTo)) &&
  (filters.type === null || typeOf(item) === filters.type);

export const countFilters = (filters: LibraryFilters) =>
  filters.genres.length +
  [
    filters.minRating > 0,
    filters.yearFrom !== null,
    filters.yearTo !== null,
    filters.type !== null,
  ].filter(Boolean).length;

/** Each genre once, whatever its case. The spelling that sorts first wins, so it does not change with the order of the items. */
export const genresOf = (items: IItem[]) => {
  const byKey = new Map<string, string>();
  for (const genre of items.flatMap((item) => item.genres)) {
    const known = byKey.get(genreKey(genre));
    if (known === undefined || genre.localeCompare(known) < 0)
      byKey.set(genreKey(genre), genre);
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

export const browseItems = (
  items: IItem[],
  matchesTab: (item: IItem) => boolean,
  browse: LibraryBrowse,
) => {
  const matched = items.filter(
    (item) =>
      matchesTab(item) &&
      matchesQuery(item, browse.query) &&
      matchesFilters(item, browse.filters),
  );
  const sorter = SORTERS[browse.sort];
  const sorted = sorter ? [...matched].sort(sorter) : matched;

  const pageCount = Math.max(1, Math.ceil(sorted.length / browse.pageSize));
  const page = Math.min(Math.max(1, browse.page), pageCount);
  const start = (page - 1) * browse.pageSize;
  const visible = sorted.slice(start, start + browse.pageSize);

  return {
    visible,
    total: sorted.length,
    page,
    pageCount,
    first: sorted.length === 0 ? 0 : start + 1,
    last: start + visible.length,
  };
};
