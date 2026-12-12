"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import type { ProfileCardProps } from "./ProfileCard.types";

export function useProfileCard({
  onOpenSettings,
}: Pick<ProfileCardProps, "onOpenSettings">) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  };

  return {
    menuOpen,
    toggleRef,
    closeMenu,
    toggleMenu: () => setMenuOpen((open) => !open),
    openSettings: () => {
      closeMenu();
      onOpenSettings?.();
    },
    handleKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menuOpen) return;
      event.stopPropagation();
      closeMenu();
    },
  };
}
