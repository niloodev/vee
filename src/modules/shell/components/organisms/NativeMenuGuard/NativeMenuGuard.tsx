"use client";

import type { NativeMenuGuardProps } from "./NativeMenuGuard.types";
import { wantsNativeMenu } from "./NativeMenuGuard.utils";

/** Keeps the browser menu, with its reload and print, out of the app. Text still gets it, and no menu of Vee opens there. */
export function NativeMenuGuard({ children }: NativeMenuGuardProps) {
  return (
    <div
      className="contents"
      onContextMenuCapture={(event) => {
        if (wantsNativeMenu(event)) event.stopPropagation();
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </div>
  );
}
