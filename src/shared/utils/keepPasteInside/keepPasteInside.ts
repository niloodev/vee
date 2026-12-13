import type { ClipboardEvent } from "react";

/** Stops a paste in a dialog from reaching the field that opened it. */
export const keepPasteInside = (event: ClipboardEvent) =>
  event.stopPropagation();
