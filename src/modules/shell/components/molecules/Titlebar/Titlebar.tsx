"use client";

import { StatusDot, Titlebar as Bar } from "@niloodev/frog-ui";

import { useTitlebar } from "./Titlebar.hook";
import { WindowControls } from "./subcomponents";

export function Titlebar() {
  const { isMaximized, minimize, toggleMaximize, close, title, statusPath } =
    useTitlebar();

  return (
    <Bar
      data-tauri-drag-region
      className="select-none pr-0"
      title={
        <span aria-hidden className="pointer-events-none">
          {title}
        </span>
      }
      aside={
        <>
          <span
            aria-hidden
            className="pointer-events-none flex min-w-0 items-center gap-2 text-text-dim"
          >
            <StatusDot />
            {statusPath}
          </span>
          <WindowControls
            isMaximized={isMaximized}
            onMinimize={minimize}
            onToggleMaximize={toggleMaximize}
            onClose={close}
          />
        </>
      }
    />
  );
}
