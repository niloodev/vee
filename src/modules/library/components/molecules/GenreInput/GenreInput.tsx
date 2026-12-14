"use client";

import { TagInput } from "@niloodev/frog-ui";

import { MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import { frogMessages, useText } from "@/shared/i18n";

import { useGenreInput } from "./GenreInput.hook";
import { messages } from "./GenreInput.messages";
import type { GenreInputProps } from "./GenreInput.types";

/** Genres as tags, with a few suggestions to add with one press. */
export function GenreInput({
  label,
  value,
  onValueChange,
  placeholder,
  suggestions,
}: GenreInputProps) {
  const t = useText();
  const { available, accept } = useGenreInput({ value, suggestions });

  return (
    <TagInput
      label={label}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      max={MAX_GENRES}
      accept={accept}
      fullLabel={t(messages.full(MAX_GENRES))}
      refusedLabel={() => t(messages.tooLong(MAX_GENRE_LENGTH))}
      repeatedLabel={(tag) => t(frogMessages.repeatedTag(tag))}
      addedLabel={(tags) => t(frogMessages.addedTags(tags))}
      removedLabel={(tag) => t(frogMessages.removedTag(tag))}
      removeLabel={(tag) => t(frogMessages.removeTag(tag))}
      suggestions={available}
      suggestionsLabel={t(messages.suggested)}
      suggestLabel={(genre) => t(messages.add(genre))}
    />
  );
}
