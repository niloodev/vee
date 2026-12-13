import type { MouseEvent } from "react";

/** Moves the focus to the first field next to the button clicked, such as the stars after clearing a rating. */
export const focusFirstInput = ({ currentTarget }: MouseEvent<HTMLElement>) =>
  currentTarget.parentElement?.querySelector("input")?.focus();
