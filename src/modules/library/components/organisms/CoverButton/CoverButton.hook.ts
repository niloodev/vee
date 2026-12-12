"use client";

import { useState } from "react";

import { coverKindOf } from "@/modules/library/services";

import type { CoverButtonProps } from "./CoverButton.types";

export function useCoverButton({ item }: Pick<CoverButtonProps, "item">) {
  const [isOpen, setIsOpen] = useState(false);

  return {
    kind: coverKindOf(item),
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };
}
