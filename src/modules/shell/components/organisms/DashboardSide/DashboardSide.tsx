"use client";

import { SegmentedControl } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { Logo, NavList, ProfileCard } from "@/shared/components/molecules";

import { useDashboardSide } from "./DashboardSide.hook";

export function DashboardSide() {
  const {
    moduleItems,
    domainsLabel,
    nav,
    activeModuleId,
    activeTabId,
    accountName,
    accountUsername,
    accountAvatar,
    openAccountModal,
    selectModule,
    selectTab,
  } = useDashboardSide();

  return (
    <aside className="flex h-full min-h-0 w-[248px] flex-none flex-col border-r border-border-default bg-surface-card font-mono">
      <div className="border-b border-border-default px-4 py-3.5">
        <Logo size={20} />
      </div>
      <div className="px-3 pt-3">
        <SegmentedControl
          label={domainsLabel}
          fill="solid"
          block
          items={moduleItems.map(({ icon, ...item }) => ({
            ...item,
            icon: <Icon name={icon} size={14} />,
          }))}
          value={activeModuleId}
          onValueChange={selectModule}
        />
      </div>
      <NavList sections={nav} activeId={activeTabId} onSelect={selectTab} />
      <ProfileCard
        name={accountName}
        username={accountUsername}
        avatar={accountAvatar}
        onOpenSettings={openAccountModal}
      />
    </aside>
  );
}
