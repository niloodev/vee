import {
  SORT_OPTIONS,
  VIEW_OPTIONS,
} from "@/modules/library/library.constants";
import { browseMessages } from "@/modules/library/library.messages";
import { commonMessages } from "@/shared/i18n";
import type { Translate } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";

import type { BrowseMenuProps } from "./browseMenu.types";
import { menuIcon, withLines } from "./menu.utils";

/** The menu of the library itself, away from any item. */
export const browseMenu = (
  {
    label,
    addLabel,
    view,
    sort,
    isSearching,
    onAdd,
    onView,
    onSort,
    onClear,
    onSettings,
  }: BrowseMenuProps,
  t: Translate,
): MenuContent => ({
  label,
  items: withLines([
    [
      { label: addLabel, icon: menuIcon("plus"), onSelect: onAdd },
      ...(isSearching
        ? [
            {
              label: t(browseMessages.clearSearch),
              icon: menuIcon("x"),
              onSelect: onClear,
            },
          ]
        : []),
    ],
    [
      { type: "heading", label: t(browseMessages.view), single: true },
      ...VIEW_OPTIONS.map((option) => ({
        label: t(option.label),
        checked: option.value === view,
        onSelect: () => onView(option.value),
      })),
    ],
    [
      { type: "heading", label: t(browseMessages.sortBy), single: true },
      ...SORT_OPTIONS.map((option) => ({
        label: t(option.label),
        checked: option.value === sort,
        onSelect: () => onSort(option.value),
      })),
    ],
    [
      {
        label: t(commonMessages.settings),
        icon: menuIcon("settings"),
        onSelect: onSettings,
      },
    ],
  ]),
});
