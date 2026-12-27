import type { LibraryFilters, LibraryState } from "./librarySlice.types";

export const PAGE_SIZES = [12, 24, 48];

export const EMPTY_FILTERS: LibraryFilters = {
  genres: [],
  minRating: 0,
  yearFrom: null,
  yearTo: null,
  type: null,
};

export const defaultLibraryState: LibraryState = {
  library: {
    query: "",
    sort: "recent",
    view: "grid",
    filters: EMPTY_FILTERS,
    page: 1,
    pageSize: PAGE_SIZES[0],
    openItemId: null,
    editor: null,
  },
  outsideLinks: {},
};
