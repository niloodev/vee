"use client";

import { Button } from "@niloodev/frog-ui";

import { LibraryToolbar } from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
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
import { useText } from "@/shared/i18n";

import { useLibraryPage } from "./LibraryPage.hook";
import { messages } from "./LibraryPage.messages";
import type { LibraryPageProps } from "./LibraryPage.types";

export function LibraryPage(props: LibraryPageProps) {
  const t = useText();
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
          <SectionHead icon="grid" title={t(config.gridTitle)} count={total} />
        )}

        {total === 0 && searching && (
          <EmptyState
            label={t(messages.noMatches)}
            hint={t(messages.noMatchesHint)}
          >
            <Button variant="secondary" size="sm" onClick={clearSearch}>
              {t(messages.clearSearch)}
            </Button>
          </EmptyState>
        )}
        {total === 0 && !searching && (
          <EmptyState label={t(config.emptyLabel)} hint={t(config.emptyHint)}>
            {isEmpty && (
              <Button
                variant="primary"
                icon={<Icon name="plus" size={15} />}
                onClick={add}
              >
                {t(config.addLabel)}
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
