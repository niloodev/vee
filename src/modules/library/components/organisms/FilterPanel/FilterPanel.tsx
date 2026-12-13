"use client";

import { Button, Input, Rating } from "@niloodev/frog-ui";

import { Chip, Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { focusFirstInput } from "@/shared/utils";

import { messages } from "./FilterPanel.messages";
import { useFilterPanel } from "./FilterPanel.hook";
import type { FilterPanelProps } from "./FilterPanel.types";
import { FilterGroup } from "./subcomponents";

export function FilterPanel({ types, genres }: FilterPanelProps) {
  const t = useText();
  const {
    filters,
    filterCount,
    toggleGenre,
    isGenreSelected,
    pickType,
    pickRating,
    changeYearFrom,
    changeYearTo,
    clear,
  } = useFilterPanel();

  return (
    <div className="grid max-h-[50vh] grid-cols-[1.4fr_1fr] items-start gap-6 overflow-y-auto border-t border-border-default bg-surface-card/60 px-12 py-4">
      <FilterGroup label={t(messages.genre)}>
        <div className="flex flex-wrap gap-[7px]">
          {genres.map((genre) => (
            <Chip
              key={genre}
              label={genre}
              selected={isGenreSelected(genre)}
              onClick={() => toggleGenre(genre)}
            />
          ))}
          {genres.length === 0 && (
            <span className="text-[11px] text-text-dim">
              {t(messages.noGenres)}
            </span>
          )}
        </div>
      </FilterGroup>

      <div className="flex flex-col gap-4">
        <FilterGroup label={t(messages.type)}>
          <div className="flex flex-wrap gap-[7px]">
            <Chip
              label={t(messages.all)}
              selected={filters.type === null}
              onClick={() => pickType(null)}
            />
            {types.map((type) => (
              <Chip
                key={type.value}
                label={t(type.label)}
                icon={type.icon}
                color={type.color}
                selected={filters.type === type.value}
                onClick={() => pickType(type.value)}
              />
            ))}
          </div>
        </FilterGroup>

        <div className="flex flex-wrap items-start gap-7">
          <FilterGroup label={t(messages.rating)}>
            <div className="flex items-center gap-2">
              <Rating
                label={t(messages.rating)}
                size="md"
                scoreLabel={(score, max) => t(frogMessages.score(score, max))}
                value={filters.minRating}
                onValueChange={pickRating}
              />
              {filters.minRating > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon name="x" size={14} />}
                  onClick={(event) => {
                    focusFirstInput(event);
                    pickRating(0);
                  }}
                >
                  {t(messages.anyRating)}
                </Button>
              )}
            </div>
          </FilterGroup>
          <FilterGroup label={t(messages.year)}>
            <div className="flex items-center gap-2">
              <div className="w-[84px]">
                <Input
                  type="number"
                  aria-label={t(messages.yearFrom)}
                  placeholder={t(messages.from)}
                  value={filters.yearFrom ?? ""}
                  onChange={(event) => changeYearFrom(event.target.value)}
                />
              </div>
              <span className="text-text-faint">-</span>
              <div className="w-[84px]">
                <Input
                  type="number"
                  aria-label={t(messages.yearTo)}
                  placeholder={t(messages.to)}
                  value={filters.yearTo ?? ""}
                  onChange={(event) => changeYearTo(event.target.value)}
                />
              </div>
            </div>
          </FilterGroup>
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
