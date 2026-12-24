import type { MenuEntry } from "@niloodev/frog-ui";
import { createElement } from "react";

import { Icon } from "@/shared/components/atoms";
import type { IconName } from "@/shared/components/atoms";

export const menuIcon = (name: IconName) =>
  createElement(Icon, { name, size: 15 });

/** Joins groups of entries with a line between them, leaving the empty ones out. */
export const withLines = (groups: MenuEntry[][]) =>
  groups
    .filter((group) => group.length > 0)
    .flatMap((group, index): MenuEntry[] =>
      index === 0 ? group : [{ type: "separator" }, ...group],
    );
