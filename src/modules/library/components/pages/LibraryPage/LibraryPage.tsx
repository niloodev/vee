"use client";

import { LibraryToolbar } from "@/modules/library/components/organisms";
import { Button, Icon } from "@/shared/components/atoms";
import {
  EmptyState,
  GridBackground,
  Pagination,
  SectionHead,
} from "@/shared/components/molecules";
import {
  DashboardView,
  ItemGrid,
  ItemList,
} from "@/shared/components/organisms";

import { useLibraryPage } from "./LibraryPage.hook";
import type { LibraryPageProps } from "./LibraryPage.types";

export function LibraryPage(props: LibraryPageProps) {
  const { config } = props;
  const {
    genres,
    cards,
    view,
    eyebrow,
    heading,
    subtitle,
    scrollKey,
    stats,
    featured,
    total,
    isHome,
    isEmpty,
    searching,
    openItem,
    runFeatured,
    add,
    clearSearch,
    pagination,
  } = useLibraryPage(props);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <GridBackground />
      <DashboardView
        toolbar={<LibraryToolbar config={config} genres={genres} onAdd={add} />}
        eyebrow={eyebrow}
        heading={heading}
        subtitle={subtitle}
        scrollKey={scrollKey}
        stats={stats}
        featured={featured}
        onOpen={openItem}
        onAction={runFeatured}
      >
        {isHome && (
          <SectionHead icon="grid" title={config.gridTitle} count={total} />
        )}

        {total === 0 && searching && (
          <EmptyState
            label="No matches"
            hint="Nothing here matches your search and filters."
          >
            <Button variant="secondary" size="sm" onClick={clearSearch}>
              Clear search
            </Button>
          </EmptyState>
        )}
        {total === 0 && !searching && (
          <EmptyState label={config.emptyLabel} hint={config.emptyHint}>
            {isEmpty && (
              <Button
                variant="primary"
                icon={<Icon name="plus" size={15} />}
                onClick={add}
              >
                {config.addLabel}
              </Button>
            )}
          </EmptyState>
        )}
        {total > 0 && view === "grid" && (
          <ItemGrid cards={cards} onOpen={openItem} />
        )}
        {total > 0 && view === "list" && (
          <ItemList cards={cards} onOpen={openItem} />
        )}
        {total > 0 && <Pagination {...pagination} />}
      </DashboardView>
    </div>
  );
}
