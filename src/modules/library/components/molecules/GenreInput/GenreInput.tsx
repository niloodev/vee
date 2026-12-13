"use client";

import { Button, TagInput } from "@niloodev/frog-ui";

import { MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import { Icon } from "@/shared/components/atoms";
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
  const { available, add, accept } = useGenreInput({
    value,
    onValueChange,
    suggestions,
  });

  return (
    <div className="flex flex-col gap-2">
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
      />
      {available.length > 0 && (
        <div
          role="group"
          aria-label={t(messages.suggested)}
          className="flex flex-wrap gap-1.5"
        >
          {available.map((genre) => (
            <Button
              key={genre}
              variant="ghost"
              size="sm"
              icon={<Icon name="plus" size={13} />}
              aria-label={t(messages.add(genre))}
              onClick={() => add(genre)}
            >
              {genre}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
