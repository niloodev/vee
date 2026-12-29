import {
  SORT_OPTIONS,
  VIEW_OPTIONS,
} from "@/modules/library/library.constants";
import { browseMessages } from "@/modules/library/library.messages";
import { commonMessages } from "@/shared/i18n";
import type { Translate } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";

import type { BrowseMenuProps } from "./browseMenu.types";
import { choiceMenu, menuIcon, withLines } from "./menu.utils";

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
      choiceMenu(
        {
          label: t(browseMessages.sortBy),
          icon: "sort",
          options: SORT_OPTIONS.map(({ value, label }) => ({
            value,
            label: t(label),
          })),
          value: sort,
          onChoose: onSort,
        },
        t,
      ),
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
