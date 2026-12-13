"use client";

import { countFilters, genreKey } from "@/modules/library/browse";
import { EMPTY_FILTERS } from "@/modules/library/store/librarySlice";
import type { LibraryFilters } from "@/modules/library/store/librarySlice";
import { useApp } from "@/modules/shell/store/appSlice";

import type { FilterPanelProps } from "./FilterPanel.types";

const sameGenre = (a: string) => (b: string) => genreKey(a) === genreKey(b);

const toYear = (value: number | null) =>
  value === null ? null : Math.trunc(value);

export function useFilterPanel({ genres }: Pick<FilterPanelProps, "genres">) {
  const { library, browseLibrary } = useApp();
  const { filters } = library;

  const change = (update: Partial<LibraryFilters>) =>
    browseLibrary({ filters: { ...filters, ...update } });

  return {
    filters,
    filterCount: countFilters(filters),
    genreOptions: [
      ...genres,
      ...filters.genres.filter((picked) => !genres.some(sameGenre(picked))),
    ],
    selectedGenres: [
      ...genres.filter((genre) => filters.genres.some(sameGenre(genre))),
      ...filters.genres.filter((picked) => !genres.some(sameGenre(picked))),
    ],
    pickGenres: (picked: string[]) => change({ genres: picked }),
    pickType: (type: string | null) => change({ type }),
    pickRating: (rating: number) => change({ minRating: rating }),
    changeYearFrom: (value: number | null) =>
      change({ yearFrom: toYear(value) }),
    changeYearTo: (value: number | null) => change({ yearTo: toYear(value) }),
    clear: () => browseLibrary({ filters: EMPTY_FILTERS }),
  };
}
