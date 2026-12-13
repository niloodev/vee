import { createElement, useMemo } from "react";

import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";
import { shellModules } from "@/modules/shell/shell.config";
import { useApp } from "@/modules/shell/store/appSlice";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./DashboardSide.messages";

export function useDashboardSide() {
  const t = useText();
  const {
    account,
    items,
    setActiveModule,
    setActiveTab,
    browseLibrary,
    resetLibrarySearch,
    openItem,
    openAccountModal,
  } = useApp();
  const { activeModule, activeTabId } = useActiveModule();

  const moduleItems = shellModules.map((module) => ({
    value: module.id,
    label: t(module.label),
    icon: createElement(Icon, { name: module.icon, size: 14 }),
  }));

  const selectModule = (moduleId: string) => {
    const target = shellModules.find((module) => module.id === moduleId);
    if (!target) return;
    resetLibrarySearch();
    openItem(null);
    setActiveModule(target.id, target.defaultTabId);
  };

  const selectTab = (tabId: string) => {
    browseLibrary({ page: 1 });
    openItem(null);
    setActiveTab(tabId);
  };

  const nav = useMemo(() => {
    const { library } = activeModule;
    const pool = items.data.filter((item) => item.domain === library.domain);
    return activeModule.nav.map((section) => ({
      ...section,
      items: section.items.map((item) => ({
        ...item,
        count: pool.filter(library.tabs[item.id].matches).length,
      })),
    }));
  }, [activeModule, items.data]);

  return {
    moduleItems,
    domainsLabel: t(messages.domains),
    nav,
    activeModuleId: activeModule.id,
    activeTabId,
    accountName: account.data?.displayName ?? t(messages.guest),
    accountUsername: account.data?.username,
    accountAvatar: account.data?.avatar || undefined,
    openAccountModal,
    selectModule,
    selectTab,
  };
}
