import type { MouseEvent } from "react";

/** Moves the focus to the first field next to the button clicked, which is about to leave the screen. */
export const focusFirstInput = ({ currentTarget }: MouseEvent<HTMLElement>) =>
  currentTarget.parentElement?.querySelector("input")?.focus();
