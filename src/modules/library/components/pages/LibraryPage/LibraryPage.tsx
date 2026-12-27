"use client";

import {
  Button,
  EmptyState,
  GridBackground,
  SectionHead,
} from "@niloodev/frog-ui";

import { LibraryToolbar } from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { MenuArea, Pagination } from "@/shared/components/molecules";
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
  const { config, menuOf } = props;
  const {
    menu,
    menuAt,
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
    emptyHint,
    searching,
    openItem,
    runFeatured,
    add,
    clearSearch,
    pagination,
    searchRef,
  } = useLibraryPage(props);

  return (
    <MenuArea
      {...menu}
      menuOf={menuAt}
      className="relative flex flex-1 flex-col overflow-hidden"
    >
      <GridBackground interactive fade />
      <DashboardView
        toolbar={
          <LibraryToolbar
            config={config}
            genres={genres}
            onAdd={add}
            searchRef={searchRef}
          />
        }
        eyebrow={eyebrow}
        heading={heading}
        subtitle={subtitle}
        scrollKey={scrollKey}
        stats={stats}
        featured={featured}
        onOpen={openItem}
        onAction={runFeatured}
        menuOf={menuOf}
      >
        {isHome && (
          <SectionHead
            level={2}
            icon={<Icon name="grid" size={16} />}
            title={t(config.gridTitle)}
            count={total}
          />
        )}

        {total === 0 && searching && (
          <EmptyState
            titleLevel={2}
            title={t(messages.noMatches)}
            outlined
            action={
              <Button variant="secondary" size="sm" onClick={clearSearch}>
                {t(messages.clearSearch)}
              </Button>
            }
          >
            {t(messages.noMatchesHint)}
          </EmptyState>
        )}
        {total === 0 && !searching && (
          <EmptyState
            titleLevel={2}
            title={t(config.emptyLabel)}
            outlined
            action={
              isEmpty && (
                <Button
                  variant="primary"
                  icon={<Icon name="plus" size={15} />}
                  onClick={add}
                >
                  {t(config.addLabel)}
                </Button>
              )
            }
          >
            {t(emptyHint)}
          </EmptyState>
        )}
        {total > 0 && view === "grid" && (
          <ItemGrid
            cards={cards}
            onOpen={openItem}
            menuOf={menuOf}
            titleLevel={isHome ? 3 : 2}
          />
        )}
        {total > 0 && view === "list" && (
          <ItemList cards={cards} onOpen={openItem} menuOf={menuOf} />
        )}
        {total > 0 && <Pagination {...pagination} />}
      </DashboardView>
    </MenuArea>
  );
}
