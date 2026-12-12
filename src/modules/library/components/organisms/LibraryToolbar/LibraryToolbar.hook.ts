"use client";

import { useState } from "react";

import { countFilters } from "@/modules/library/browse";
import type { LibrarySort } from "@/modules/library/store/librarySlice";
import { useApp } from "@/modules/shell/store/appSlice";

export function useLibraryToolbar() {
  const { library, browseLibrary } = useApp();
  const [filtersOpen, setFiltersOpen] = useState(false);

  return {
    query: library.query,
    sort: library.sort,
    view: library.view,
    filterCount: countFilters(library.filters),
    filtersOpen,
    toggleFilters: () => setFiltersOpen((open) => !open),
    search: (query: string) => browseLibrary({ query }),
    sortBy: (sort: string) => browseLibrary({ sort: sort as LibrarySort }),
    showGrid: () => browseLibrary({ view: "grid", page: library.page }),
    showList: () => browseLibrary({ view: "list", page: library.page }),
  };
}
