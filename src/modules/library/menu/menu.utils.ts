import type { MenuEntry } from "@niloodev/frog-ui";
import { createElement } from "react";

import { frogMessages } from "@/shared/i18n";
import type { Translate } from "@/shared/i18n";
import { Icon } from "@/shared/components/atoms";
import type { IconName } from "@/shared/components/atoms";

export const menuIcon = (name: IconName) =>
  createElement(Icon, { name, size: 15 });

/** One choice among many, in a menu beside this one. */
export const choiceMenu = <Value>(
  {
    label,
    icon,
    options,
    value,
    onChoose,
  }: {
    label: string;
    icon: IconName;
    options: { value: Value; label: string }[];
    value: Value;
    onChoose: (value: Value) => void;
  },
  t: Translate,
): MenuEntry => ({
  type: "submenu",
  label,
  icon: menuIcon(icon),
  backLabel: t(frogMessages.back),
  items: [
    { type: "heading", label, single: true },
    ...options.map((option) => ({
      label: option.label,
      checked: option.value === value,
      onSelect: () => {
        if (option.value !== value) onChoose(option.value);
      },
    })),
  ],
});

/** Joins groups of entries with a line between them, leaving the empty ones out. */
export const withLines = (groups: MenuEntry[][]) =>
  groups
    .filter((group) => group.length > 0)
    .flatMap((group, index): MenuEntry[] =>
      index === 0 ? group : [{ type: "separator" }, ...group],
    );
