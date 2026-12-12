"use client";

import { useMemo } from "react";

import { browseItems, countFilters, genresOf } from "@/modules/library/browse";
import { countOf } from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import { PAGE_SIZES } from "@/modules/library/store/librarySlice";
import { useApp } from "@/modules/shell/store/appSlice";

import type { LibraryPageProps } from "./LibraryPage.types";

export function useLibraryPage({
  config,
  activeTabId,
  onLaunch,
}: LibraryPageProps) {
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
    () => config.toCards(result.visible),
    [config, result.visible],
  );

  const query = library.query.trim();
  const searching = query !== "" || countFilters(library.filters) > 0;
  const isHome = tab === config.tabs.library && !searching;
  const dashboard = useMemo(
    () =>
      isHome ? config.buildDashboard(pool, progress.monthMinutes) : undefined,
    [config, isHome, pool, progress.monthMinutes],
  );

  return {
    genres,
    cards,
    view: library.view,
    eyebrow: `${config.label} · ${isHome ? "Dashboard" : "Filtered"}`,
    heading: query ? `“${query}”` : tab.heading,
    subtitle: `${tab.subtitle} · ${countOf(result.total, config.noun)}`,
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
    clearSearch: resetLibrarySearch,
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
