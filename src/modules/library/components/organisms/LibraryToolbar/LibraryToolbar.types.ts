import type { Ref } from "react";

import type { LibraryConfig } from "@/modules/library/library.types";

export interface LibraryToolbarProps {
  config: LibraryConfig;
  genres: string[];
  onAdd: () => void;
  /** Lets the page give the focus back to the search. */
  searchRef?: Ref<HTMLInputElement>;
}
