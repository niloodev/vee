"use client";

import { useRef } from "react";
import type { MouseEvent } from "react";

import type { MenuContent } from "@/shared/types";
import { isTextField } from "@/shared/utils";

import type { MenuAreaProps, TargetMenu } from "./MenuArea.types";

const layerOf = (element: Element | null) =>
  element?.closest("dialog, [popover]");

export function useMenuArea({
  label,
  items,
  menuOf,
}: Pick<MenuAreaProps, "label" | "items" | "menuOf">) {
  const areaRef = useRef<HTMLDivElement>(null);

  /** Nothing for a layer over the area, nor for a text field, which has the menu of the system. */
  const menuAt = (target: Element): TargetMenu | null => {
    if (layerOf(target) !== layerOf(areaRef.current) || isTextField(target))
      return null;
    return menuOf?.(target) ?? { label, items };
  };

  /** Before the menu opens, because the focus goes back to who had it. */
  const focusOpener = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    menuAt(event.target)?.opener?.focus({ preventScroll: true });
  };

  return {
    areaRef,
    itemsAt: (target: Element): MenuContent["items"] | null =>
      menuAt(target)?.items ?? null,
    labelAt: (target: Element) => menuAt(target)?.label ?? label,
    focusOpener,
  };
}
