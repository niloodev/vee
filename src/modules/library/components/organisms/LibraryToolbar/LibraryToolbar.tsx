"use client";

import { FilterPanel } from "@/modules/library/components/organisms/FilterPanel";
import {
  Button,
  Icon,
  IconButton,
  Input,
  Select,
} from "@/shared/components/atoms";

import { SORT_OPTIONS } from "./LibraryToolbar.constants";
import { useLibraryToolbar } from "./LibraryToolbar.hook";
import type { LibraryToolbarProps } from "./LibraryToolbar.types";

export function LibraryToolbar({ config, genres, onAdd }: LibraryToolbarProps) {
  const {
    query,
    sort,
    view,
    filterCount,
    filtersOpen,
    toggleFilters,
    search,
    sortBy,
    showGrid,
    showList,
  } = useLibraryToolbar();

  return (
    <div className="sticky top-0 z-[5] border-b border-border-default bg-background/90 backdrop-blur-md">
      <div className="flex items-center gap-3.5 px-12 py-3">
        <div role="search" className="max-w-[400px] flex-1">
          <Input
            type="search"
            aria-label={config.searchLabel}
            placeholder={`${config.searchLabel}…`}
            prefix={<Icon name="search" size={15} />}
            value={query}
            onChange={(event) => search(event.target.value)}
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant={filtersOpen || filterCount > 0 ? "primary" : "secondary"}
            size="sm"
            icon={<Icon name="sliders" size={14} />}
            aria-expanded={filtersOpen}
            onClick={toggleFilters}
          >
            Filters{filterCount > 0 && ` · ${filterCount}`}
          </Button>
          <IconButton
            icon="grid"
            label="Grid view"
            active={view === "grid"}
            onClick={showGrid}
          />
          <IconButton
            icon="list"
            label="List view"
            active={view === "list"}
            onClick={showList}
          />
          <div className="w-[170px]">
            <Select
              aria-label="Sort by"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(event) => sortBy(event.target.value)}
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            icon={<Icon name="plus" size={15} />}
            onClick={onAdd}
          >
            {config.addLabel}
          </Button>
        </div>
      </div>

      {filtersOpen && <FilterPanel types={config.types} genres={genres} />}
    </div>
  );
}
