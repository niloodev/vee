"use client";

import {
  Button,
  Container,
  SearchField,
  SegmentedControl,
  Select,
} from "@niloodev/frog-ui";

import { FilterPanel } from "@/modules/library/components/organisms/FilterPanel";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { SORT_OPTIONS } from "./LibraryToolbar.constants";
import { useLibraryToolbar } from "./LibraryToolbar.hook";
import { messages } from "./LibraryToolbar.messages";
import type { LibraryToolbarProps } from "./LibraryToolbar.types";

export function LibraryToolbar({
  config,
  genres,
  onAdd,
  searchRef,
}: LibraryToolbarProps) {
  const t = useText();
  const {
    query,
    sort,
    view,
    filterCount,
    filtersOpen,
    toggleFilters,
    search,
    sortBy,
    pickView,
  } = useLibraryToolbar();

  return (
    <div className="sticky top-0 z-[5] border-b border-border-default bg-background/90 backdrop-blur-md">
      <Container size="lg" className="flex items-center gap-3.5 py-3">
        <div role="search" className="max-w-[400px] flex-1">
          <SearchField
            ref={searchRef}
            aria-label={t(config.searchLabel)}
            placeholder={`${t(config.searchLabel)}…`}
            value={query}
            clearLabel={t(frogMessages.clear)}
            onValueChange={search}
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            icon={<Icon name="sliders" size={14} />}
            aria-expanded={filtersOpen}
            onClick={toggleFilters}
          >
            {t(messages.filters)}
            {filterCount > 0 && ` · ${filterCount}`}
          </Button>
          <SegmentedControl
            label={t(messages.view)}
            fill="soft"
            items={[
              {
                value: "grid",
                label: t(messages.grid),
                icon: <Icon name="grid" size={15} />,
                iconOnly: true,
              },
              {
                value: "list",
                label: t(messages.list),
                icon: <Icon name="list" size={15} />,
                iconOnly: true,
              },
            ]}
            value={view}
            onValueChange={pickView}
          />
          <div className="w-[170px]">
            <Select
              aria-label={t(messages.sortBy)}
              options={SORT_OPTIONS.map(({ value, label }) => ({
                value,
                label: t(label),
              }))}
              value={sort}
              onChange={(event) => sortBy(event.target.value)}
            />
          </div>
          <Button
            variant="primary"
            size="md"
            icon={<Icon name="plus" size={15} />}
            onClick={onAdd}
          >
            {t(config.addLabel)}
          </Button>
        </div>
      </Container>

      {filtersOpen && <FilterPanel types={config.types} genres={genres} />}
    </div>
  );
}
