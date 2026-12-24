import type { MenuEntry } from "@niloodev/frog-ui";
import { createElement, useMemo } from "react";

import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";
import { shellModules } from "@/modules/shell/shell.config";
import { useApp } from "@/modules/shell/store/appSlice";
import { useUpdateMenu } from "@/modules/updates/hooks";
import { Icon } from "@/shared/components/atoms";
import type { IconName } from "@/shared/components/atoms/Icon";
import { useText } from "@/shared/i18n";

import { messages } from "./DashboardSide.messages";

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
    openEditor,
    openAccountModal,
  } = useApp();
  const { activeModule, activeTabId } = useActiveModule();
  const updateEntries = useUpdateMenu();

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

  const settings: MenuEntry = {
    label: t(messages.settings),
    icon: icon("settings", 15),
    onSelect: openAccountModal,
  };

  const areaItems: MenuEntry[] = [
    { type: "heading", label: t(messages.domains), single: true },
    ...moduleItems.map(({ value, label }) => ({
      label,
      checked: value === activeModule.id,
      onSelect: () => {
        if (value !== activeModule.id) selectModule(value);
      },
    })),
    { type: "separator" },
    ...(items.status === "ready"
      ? [
          {
            label: t(activeModule.library.addLabel),
            icon: icon("plus", 15),
            onSelect: () => openEditor(null),
          },
        ]
      : []),
    settings,
    ...updateEntries,
  ];

  return {
    areaLabel: t(messages.side),
    areaItems,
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
    },
    menuLabel: t(messages.menu),
    menuItems: [settings, ...updateEntries],
    selectModule,
    selectTab,
  };
}
