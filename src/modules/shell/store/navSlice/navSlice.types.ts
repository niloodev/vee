import type { DomainId } from "@/shared/types";

export interface NavState {
  nav: {
    activeModuleId: string;
    activeTabId: string;
  };
}

export interface NavActions {
  setActiveModule: (moduleId: string, defaultTabId: string) => void;
  /** Goes to the library of a domain. Already there, the tab and the search stay. */
  showDomain: (domain: DomainId) => void;
  setActiveTab: (tabId: string) => void;
}

export type NavSlice = NavState & NavActions;
