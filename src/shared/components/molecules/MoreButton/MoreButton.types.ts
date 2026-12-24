import type { MenuContent } from "@/shared/types";

export interface MoreButtonProps {
  /** Title of the item the actions are for. */
  title: string;
  /** Built only when the menu opens. */
  menu: () => MenuContent | null;
}
