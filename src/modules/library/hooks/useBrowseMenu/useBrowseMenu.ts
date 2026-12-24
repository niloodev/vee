"use client";

import { browseMenu } from "@/modules/library/menu";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import type { UseBrowseMenuProps } from "./useBrowseMenu.types";

/** The menu of the library page, away from any item. */
export function useBrowseMenu({
  config,
  isSearching,
  onAdd,
  onClear,
}: UseBrowseMenuProps) {
  const t = useText();
  const { library, browseLibrary, openAccountModal } = useApp();

  return browseMenu(
    {
      label: t(config.label),
      addLabel: t(config.addLabel),
      view: library.view,
      sort: library.sort,
      isSearching,
      onAdd,
      onView: (view) => browseLibrary({ view, page: library.page }),
      onSort: (sort) => browseLibrary({ sort }),
      onClear,
      onSettings: openAccountModal,
    },
    t,
  );
}
