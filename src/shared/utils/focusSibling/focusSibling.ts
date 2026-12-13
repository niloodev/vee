import type { MouseEvent } from "react";

/** Moves the focus to the first button next to the one clicked, which is about to leave the screen. */
export const focusSibling = ({ currentTarget }: MouseEvent<HTMLElement>) =>
  currentTarget.parentElement?.querySelector("button")?.focus();
