"use client";

import { useMemo, useRef } from "react";

import { browseItems, countFilters, genresOf } from "@/modules/library/browse";
import { countOf } from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import { PAGE_SIZES } from "@/modules/library/store/librarySlice";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { RESULT_NOUN } from "./LibraryPage.constants";
import { messages } from "./LibraryPage.messages";
import type { LibraryPageProps } from "./LibraryPage.types";

export function useLibraryPage({
  config,
  activeTabId,
  onLaunch,
}: LibraryPageProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const t = useText();
  const {
    items,
    library,
    progress,
    browseLibrary,
    resetLibrarySearch,
    openItem,
    openEditor,
  } = useApp();
  const tab = config.tabs[activeTabId] ?? config.tabs.library;

  const pool = useMemo(
    () => items.data.filter((item) => item.domain === config.domain),
    [items.data, config.domain],
  );
  const genres = useMemo(() => genresOf(pool), [pool]);
  const result = useMemo(
    () => browseItems(pool, tab.matches, library),
    [pool, tab, library],
  );
  const cards = useMemo(
    () => config.toCards(result.visible, t),
    [config, result.visible, t],
  );

  const query = library.query.trim();
  const searching = query !== "" || countFilters(library.filters) > 0;
  const isHome = tab === config.tabs.library && !searching;
  const dashboard = useMemo(
    () =>
      isHome
        ? config.buildDashboard(pool, t, progress.monthMinutes)
        : undefined,
    [config, isHome, pool, progress.monthMinutes, t],
  );

  return {
    genres,
    cards,
    view: library.view,
    eyebrow: `${t(config.label)} · ${t(isHome ? messages.dashboard : messages.filtered)}`,
    heading: query ? `“${query}”` : t(tab.heading),
    subtitle: searching
      ? t(countOf(result.total, RESULT_NOUN))
      : `${t(tab.subtitle)} · ${t(countOf(result.total, config.noun))}`,
    scrollKey: `${activeTabId} ${result.page}`,
    stats: dashboard?.stats,
    featured: dashboard?.featured,
    total: result.total,
    isHome,
    isEmpty: pool.length === 0,
    searching,
    openItem,
    runFeatured: (id: number) => {
      const item = pool.find((current) => current.id === id);
      if (item?.domain === "games" && canLaunch(item)) onLaunch(item);
      else openItem(id);
    },
    add: () => openEditor(null),
    searchRef,
    clearSearch: () => {
      resetLibrarySearch();
      searchRef.current?.focus();
    },
    pagination: {
      first: result.first,
      last: result.last,
      total: result.total,
      page: result.page,
      pageCount: result.pageCount,
      pageSize: library.pageSize,
      pageSizes: PAGE_SIZES,
      onPage: (page: number) => browseLibrary({ page }),
      onPageSize: (pageSize: number) => browseLibrary({ pageSize }),
    },
  };
}
