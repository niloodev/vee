import type { StateCreator } from "zustand";

import { shellModules } from "@/modules/shell/shell.config";
import type { AppStore } from "@/modules/shell/store/appSlice";

import type { NavSlice } from "./navSlice.types";

export const createNavSlice: StateCreator<AppStore, [], [], NavSlice> = (
  set,
  get,
) => ({
  nav: {
    activeModuleId: shellModules[0].id,
    activeTabId: shellModules[0].defaultTabId,
  },
  setActiveModule: (moduleId, defaultTabId) =>
    set(() => ({
      nav: { activeModuleId: moduleId, activeTabId: defaultTabId },
    })),
  showDomain: (domain) => {
    const { nav, setActiveModule, resetLibrarySearch } = get();
    const active = shellModules.find(({ id }) => id === nav.activeModuleId);
    const target = shellModules.find((module) => module.domain === domain);
    if (active?.domain === domain || !target) return;
    resetLibrarySearch();
    setActiveModule(target.id, target.defaultTabId);
  },
  setActiveTab: (tabId) =>
    set((state) => ({ nav: { ...state.nav, activeTabId: tabId } })),
});
