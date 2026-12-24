"use client";

import { Logo, SegmentedControl, Sidebar, UserMenu } from "@niloodev/frog-ui";

import { PlayMark } from "@/shared/components/atoms";
import { MenuArea } from "@/shared/components/molecules";

import { useDashboardSide } from "./DashboardSide.hook";

export function DashboardSide() {
  const {
    areaLabel,
    areaItems,
    moduleItems,
    domainsLabel,
    placesLabel,
    nav,
    activeModuleId,
    activeTabId,
    account,
    menuLabel,
    menuItems,
    selectModule,
    selectTab,
  } = useDashboardSide();

  return (
    <MenuArea
      label={areaLabel}
      items={areaItems}
      className="flex h-full min-h-0 flex-none border-r border-border-default"
    >
      <Sidebar
        label={placesLabel}
        sections={nav}
        activeId={activeTabId}
        onSelect={selectTab}
        header={
          <div className="flex flex-col gap-4">
            <Logo
              name="VEE"
              mark={<PlayMark size={20} />}
              size="md"
              cursor={false}
            />
            <SegmentedControl
              label={domainsLabel}
              fill="soft"
              block
              items={moduleItems}
              value={activeModuleId}
              onValueChange={selectModule}
            />
          </div>
        }
        footer={
          <UserMenu
            name={account.name}
            detail={account.detail}
            src={account.avatar}
            label={menuLabel}
            items={menuItems}
            side="top"
            align="start"
          />
        }
      />
    </MenuArea>
  );
}
