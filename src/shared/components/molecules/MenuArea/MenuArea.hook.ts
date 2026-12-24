"use client";

import { useState } from "react";
import type { MouseEvent, PointerEvent } from "react";

import type { MenuContent } from "@/shared/types";
import { isTextField } from "@/shared/utils";

import type { MenuAreaProps } from "./MenuArea.types";

const layerOf = (element: Element) => element.closest("dialog, [popover]");

export function useMenuArea({
  label,
  items,
  menuOf,
}: Pick<MenuAreaProps, "label" | "items" | "menuOf">) {
  const [chosen, setChosen] = useState<MenuContent | null>(null);

  const choose = (target: Element) => {
    const found = menuOf?.(target) ?? null;
    found?.opener?.focus({ preventScroll: true });
    setChosen(found);
  };

  /** What was pressed, or null when it is in a layer over the area. */
  const targetOf = ({ target, currentTarget }: MouseEvent<HTMLDivElement>) =>
    target instanceof Element && layerOf(target) === layerOf(currentTarget)
      ? target
      : null;

  return {
    menu: chosen ?? { label, items },
    chooseOnMenu: (event: MouseEvent<HTMLDivElement>) => {
      if (event.defaultPrevented) return;
      const target = targetOf(event);
      if (target) choose(target);
      else event.preventDefault();
    },
    chooseOnTouch: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch") return;
      const target = targetOf(event);
      if (target && !isTextField(target)) choose(target);
      else event.stopPropagation();
    },
    keepTouch: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") event.stopPropagation();
    },
  };
}
