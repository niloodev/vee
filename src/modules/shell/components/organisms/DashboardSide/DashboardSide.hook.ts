import { createElement, useMemo } from "react";

import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";
import { shellModules } from "@/modules/shell/shell.config";
import { useApp } from "@/modules/shell/store/appSlice";
import { Icon } from "@/shared/components/atoms";
import type { IconName } from "@/shared/components/atoms/Icon";
import { useText } from "@/shared/i18n";

import { messages } from "./DashboardSide.messages";

const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  const letters =
    words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
};

const icon = (name: IconName, size = 16) => createElement(Icon, { name, size });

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
    icon: icon(module.icon, 14),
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
      label: section.label ? t(section.label) : undefined,
      items: section.items.map((item) => ({
        id: item.id,
        label: t(item.label),
        icon: icon(item.icon),
        tone: item.tone,
        count: pool.filter(library.tabs[item.id].matches).length,
      })),
    }));
  }, [activeModule, items.data, t]);

  const name = account.data?.displayName || t(messages.guest);
  const username = account.data?.username;

  return {
    moduleItems,
    domainsLabel: t(messages.domains),
    placesLabel: t(messages.places),
    nav,
    activeModuleId: activeModule.id,
    activeTabId,
    account: {
      name,
      detail: username ? `@${username}` : t(messages.localProfile),
      avatar: account.data?.avatar || undefined,
      initials: initialsOf(name),
    },
    menuLabel: t(messages.menu),
    menuItems: [
      {
        label: t(messages.settings),
        icon: icon("settings", 15),
        onSelect: openAccountModal,
      },
    ],
    selectModule,
    selectTab,
  };
}
