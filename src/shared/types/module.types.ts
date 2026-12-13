import type { Tone } from "@niloodev/frog-ui";
import type { ComponentType } from "react";

import type { IconName } from "@/shared/components/atoms/Icon/Icon.types";
import type { Message } from "@/shared/i18n";

export type DomainId = "media" | "games";

export interface ModuleNavItem {
  id: string;
  label: Message;
  icon: IconName;
  /** Colors the icon while the place is not the active one. */
  tone?: Tone;
  count?: number;
}

export interface ModuleNavSection {
  label?: Message;
  items: ModuleNavItem[];
}

export interface ModulePageProps {
  activeTabId: string;
}

export interface ModuleDescriptor {
  id: string;
  label: Message;
  icon: IconName;
  domain: DomainId;
  nav: ModuleNavSection[];
  defaultTabId: string;
  Page: ComponentType<ModulePageProps>;
}
