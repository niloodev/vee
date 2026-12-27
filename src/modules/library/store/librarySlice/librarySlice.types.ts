import type { Message } from "@/shared/i18n";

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
  openItemId: number | null;
  editor: { itemId: number | null } | null;
}

/** The same title in a service outside of Vee. */
export interface OutsideLink {
  label: Message;
  /** Gives back what went wrong. */
  open: () => Promise<Message | null>;
}

export interface LibraryState {
  library: LibraryBrowse;
  /** By the uid of the item. */
  outsideLinks: Readonly<Record<string, OutsideLink>>;
}

export interface LibraryActions {
  setOutsideLinks: (links: Record<string, OutsideLink>) => void;
  browseLibrary: (change: Partial<LibraryBrowse>) => void;
  resetLibrarySearch: () => void;
  openItem: (id: number | null) => void;
  openEditor: (itemId: number | null) => void;
  closeEditor: () => void;
}

export type LibrarySlice = LibraryState & LibraryActions;
