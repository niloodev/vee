import type { ReactNode } from "react";

import type { MenuContent } from "@/shared/types";

export interface TargetMenu extends MenuContent {
  /** Takes the focus before the menu opens, so closing it gives the focus back there. */
  opener?: HTMLElement | null;
}

export interface MenuAreaProps extends MenuContent {
  /** Menu of what is under the pointer. Without one, the menu of the area opens. Runs on each render while open, so keep it pure. */
  menuOf?: (target: Element) => TargetMenu | null;
  className?: string;
  children: ReactNode;
}
