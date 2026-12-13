"use client";

import { countFilters, genreKey } from "@/modules/library/browse";
import { EMPTY_FILTERS } from "@/modules/library/store/librarySlice";
import type { LibraryFilters } from "@/modules/library/store/librarySlice";
import { useApp } from "@/modules/shell/store/appSlice";

const parseYear = (value: string) => (value === "" ? null : Number(value));

const sameGenre = (a: string) => (b: string) => genreKey(a) === genreKey(b);

export function useFilterPanel() {
  const { library, browseLibrary } = useApp();
  const { filters } = library;

  const change = (update: Partial<LibraryFilters>) =>
    browseLibrary({ filters: { ...filters, ...update } });

  return {
    filters,
    filterCount: countFilters(filters),
    isGenreSelected: (genre: string) => filters.genres.some(sameGenre(genre)),
    toggleGenre: (genre: string) =>
      change({
        genres: filters.genres.some(sameGenre(genre))
          ? filters.genres.filter((current) => !sameGenre(genre)(current))
          : [...filters.genres, genre],
      }),
    pickType: (type: string | null) => change({ type }),
    pickRating: (rating: number) =>
      change({ minRating: filters.minRating === rating ? 0 : rating }),
    changeYearFrom: (value: string) => change({ yearFrom: parseYear(value) }),
    changeYearTo: (value: string) => change({ yearTo: parseYear(value) }),
    clear: () => browseLibrary({ filters: EMPTY_FILTERS }),
  };
}
