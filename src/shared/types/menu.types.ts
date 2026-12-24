import type { MenuEntry } from "@niloodev/frog-ui";

export interface MenuContent {
  /** Accessible name of the menu, such as the title of an item. */
  label: string;
  items: MenuEntry[];
}

/** The menu of an item, or nothing when it is not in the library anymore. */
export type MenuOf = (id: number) => MenuContent | null;
