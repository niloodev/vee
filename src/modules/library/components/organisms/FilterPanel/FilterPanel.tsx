"use client";

import {
  Button,
  Container,
  MultiSelect,
  NumberInput,
  Select,
} from "@niloodev/frog-ui";

import { RatingField } from "@/modules/library/components/molecules";
import { MAX_YEAR } from "@/core/models/items";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./FilterPanel.messages";
import { useFilterPanel } from "./FilterPanel.hook";
import type { FilterPanelProps } from "./FilterPanel.types";

export function FilterPanel({ types, genres }: FilterPanelProps) {
  const t = useText();
  const {
    filters,
    filterCount,
    genreOptions,
    selectedGenres,
    pickGenres,
    pickType,
    pickRating,
    changeYearFrom,
    changeYearTo,
    clear,
  } = useFilterPanel({ genres });

  return (
    <div className="max-h-[50vh] overflow-y-auto border-t border-border-default bg-surface-card/60 py-4">
      <Container
        size="lg"
        className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] items-start gap-6"
      >
        <MultiSelect
          label={t(messages.genre)}
          hint={genres.length === 0 ? t(messages.noGenres) : undefined}
          disabled={genres.length === 0}
          options={genreOptions}
          value={selectedGenres}
          onValueChange={pickGenres}
          emptyLabel={t(messages.noMatch)}
          removeLabel={(genre) => t(frogMessages.removeTag(genre))}
        />

        {types.length > 0 && (
          <Select
            label={t(messages.type)}
            options={[
              { value: "", label: t(messages.all) },
              ...types.map((type) => ({
                value: type.value,
                label: t(type.label),
              })),
            ]}
            value={filters.type ?? ""}
            onValueChange={(type) => pickType(type || null)}
          />
        )}

        <RatingField
          label={t(messages.rating)}
          value={filters.minRating}
          onValueChange={pickRating}
          showLabel
          emptyLabel={t(messages.anyRating)}
          clearLabel={t(messages.anyRating)}
        />

        <div className="flex items-end gap-2">
          <NumberInput
            label={t(messages.yearFrom)}
            min={0}
            max={MAX_YEAR}
            step={1}
            value={filters.yearFrom}
            increaseLabel={t(frogMessages.increase)}
            decreaseLabel={t(frogMessages.decrease)}
            onValueChange={changeYearFrom}
          />
          <NumberInput
            label={t(messages.yearTo)}
            min={0}
            max={MAX_YEAR}
            step={1}
            value={filters.yearTo}
            increaseLabel={t(frogMessages.increase)}
            decreaseLabel={t(frogMessages.decrease)}
            onValueChange={changeYearTo}
          />
        </div>

        {filterCount > 0 && (
          <div className="col-span-full flex justify-end border-t border-border-default pt-3">
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon name="x" size={13} />}
              onClick={clear}
            >
              {t(messages.clear(filterCount))}
            </Button>
          </div>
        )}
      </Container>
    </div>
  );
}
