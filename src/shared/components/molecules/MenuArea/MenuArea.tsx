"use client";

import { ContextMenu } from "@niloodev/frog-ui";

import { useMenuArea } from "./MenuArea.hook";
import type { MenuAreaProps } from "./MenuArea.types";

/** One ContextMenu of frog-ui for a whole area, showing the menu of what was pressed. Layers over the area, such as dialogs, keep out of it. */
export function MenuArea({
  label,
  items,
  menuOf,
  className,
  children,
}: MenuAreaProps) {
  const { menu, chooseOnMenu, chooseOnTouch, keepTouch } = useMenuArea({
    label,
    items,
    menuOf,
  });

  return (
    <ContextMenu
      label={menu.label}
      items={menu.items}
      className={className}
      onPointerDown={keepTouch}
    >
      <div
        className="contents"
        onContextMenu={chooseOnMenu}
        onPointerDown={chooseOnTouch}
      >
        {children}
      </div>
    </ContextMenu>
  );
}
