"use client";

import { useOpenState } from "@/shared/hooks";

import type { MoreButtonProps } from "./MoreButton.types";

export function useMoreButton({ menu }: Pick<MoreButtonProps, "menu">) {
  const { isOpen, open, close } = useOpenState();

  return {
    isOpen,
    changeOpen: (next: boolean) => (next ? open() : close()),
    items: isOpen ? (menu()?.items ?? []) : [],
  };
}
