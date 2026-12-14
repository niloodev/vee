"use client";

import { StatusDot, Titlebar as Bar } from "@niloodev/frog-ui";

import { useTitlebar } from "./Titlebar.hook";
import { WindowControls } from "./subcomponents";

export function Titlebar() {
  const { isMaximized, minimize, toggleMaximize, close, title, statusPath } =
    useTitlebar();

  return (
    <header>
      <Bar
        data-tauri-drag-region="deep"
        className="select-none pr-0"
        title={<span aria-hidden>{title}</span>}
        aside={
          <>
            <StatusDot
              aria-hidden
              tone="accent"
              className="min-w-0 text-text-dim"
            >
              {statusPath}
            </StatusDot>
            <WindowControls
              isMaximized={isMaximized}
              onMinimize={minimize}
              onToggleMaximize={toggleMaximize}
              onClose={close}
            />
          </>
        }
      />
    </header>
  );
}
