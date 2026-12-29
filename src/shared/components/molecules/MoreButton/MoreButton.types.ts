import type { MenuContent } from "@/shared/types";

export interface MoreButtonProps {
  /** Title of the item the actions are for. */
  title: string;
  /** Built only when the menu opens. */
  menu: () => MenuContent | null;
  /** Over a picture, where a button with no background would get lost. */
  isOverImage?: boolean;
}
