"use client";

import { Button, MultiSelect, NumberInput, Select } from "@niloodev/frog-ui";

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
    selectedGenres,
    pickGenres,
    pickType,
    pickRating,
    changeYearFrom,
    changeYearTo,
    clear,
  } = useFilterPanel({ genres });

  return (
    <div className="grid max-h-[50vh] grid-cols-[1.4fr_1fr] items-start gap-6 overflow-y-auto border-t border-border-default bg-surface-card/60 px-12 py-4">
      <MultiSelect
        label={t(messages.genre)}
        hint={genres.length === 0 ? t(messages.noGenres) : undefined}
        disabled={genres.length === 0}
        options={genres}
        value={selectedGenres}
        onValueChange={pickGenres}
        emptyLabel={t(messages.noMatch)}
        removeLabel={(genre) => t(frogMessages.removeTag(genre))}
      />

      <div className="flex flex-col gap-4">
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

        <RatingField
          label={t(messages.rating)}
          value={filters.minRating}
          onValueChange={pickRating}
          clearLabel={t(messages.anyRating)}
          showLabel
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
    </div>
  );
}
