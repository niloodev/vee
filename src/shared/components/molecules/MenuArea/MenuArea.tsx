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
  const { areaRef, itemsAt, labelAt, focusOpener } = useMenuArea({
    label,
    items,
    menuOf,
  });

  return (
    <ContextMenu
      ref={areaRef}
      label={labelAt}
      items={itemsAt}
      className={className}
      onContextMenu={focusOpener}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") focusOpener(event);
      }}
    >
      {children}
    </ContextMenu>
  );
}
