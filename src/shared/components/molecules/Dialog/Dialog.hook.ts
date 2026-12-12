"use client";

import { useEffect, useRef } from "react";

import { FOCUSABLE } from "./Dialog.constants";

const openPanels: HTMLElement[] = [];

const keepFocusInside = (event: KeyboardEvent, panel: HTMLElement) => {
  const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const first = focusable[0] ?? panel;
  const last = focusable[focusable.length - 1] ?? panel;
  const current = document.activeElement;
  const outside = !panel.contains(current);

  if (event.shiftKey && (outside || current === first || current === panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (outside || current === last)) {
    event.preventDefault();
    first.focus();
  }
};

export function useDialog(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;

    const previous = document.activeElement;
    openPanels.push(panel);
    const target = panel.querySelector<HTMLElement>("[data-autofocus]");
    (target ?? panel).focus();

    return () => {
      openPanels.splice(openPanels.indexOf(panel), 1);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel || openPanels.at(-1) !== panel) return;
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        onClose();
      }
      if (event.key === "Tab") keepFocusInside(event, panel);
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return { panelRef };
}
