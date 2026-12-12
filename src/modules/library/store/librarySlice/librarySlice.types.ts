export type LibrarySort = "recent" | "rating" | "year" | "title";

export type LibraryView = "grid" | "list";

export interface LibraryFilters {
  genres: string[];
  minRating: number;
  yearFrom: number | null;
  yearTo: number | null;
  type: string | null;
}

export interface LibraryBrowse {
  query: string;
  sort: LibrarySort;
  view: LibraryView;
  filters: LibraryFilters;
  page: number;
  pageSize: number;
}

export interface LibraryState {
  library: LibraryBrowse;
}

export interface LibraryActions {
  browseLibrary: (change: Partial<LibraryBrowse>) => void;
  resetLibrarySearch: () => void;
}

export type LibrarySlice = LibraryState & LibraryActions;
