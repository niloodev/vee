"use client";

import { useEffect, useRef } from "react";

import { FOCUSABLE } from "./Dialog.constants";

export function useDialog(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previous = document.activeElement;
    const panel = panelRef.current;
    if (panel && !panel.contains(previous)) panel.focus();

    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const keepFocusInside = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;

      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = focusable[0] ?? panel;
      const last = focusable[focusable.length - 1] ?? panel;
      const current = document.activeElement;
      const outside = !panel.contains(current);

      if (
        event.shiftKey &&
        (outside || current === first || current === panel)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || current === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") keepFocusInside(event);
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return { panelRef };
}
