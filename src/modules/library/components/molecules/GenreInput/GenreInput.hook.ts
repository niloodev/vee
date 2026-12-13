import { MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import { genreKey } from "@/modules/library/browse";

import { VISIBLE_SUGGESTIONS } from "./GenreInput.constants";
import type { GenreInputProps } from "./GenreInput.types";

export function useGenreInput({
  value,
  onValueChange,
  suggestions = [],
}: Pick<GenreInputProps, "value" | "onValueChange" | "suggestions">) {
  const isTagged = (genre: string) =>
    value.some((current) => genreKey(current) === genreKey(genre));

  const isFull = value.length >= MAX_GENRES;

  return {
    available: isFull
      ? []
      : suggestions
          .filter((genre) => !isTagged(genre))
          .slice(0, VISIBLE_SUGGESTIONS),
    add: (genre: string) => {
      if (!isFull && !isTagged(genre)) onValueChange([...value, genre]);
    },
    accept: (genre: string) => genre.length <= MAX_GENRE_LENGTH,
  };
}
