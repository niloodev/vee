"use client";

import { StatusDot, Text, Topbar } from "@niloodev/frog-ui";

import { useTitlebar } from "./Titlebar.hook";
import { WindowControls } from "./subcomponents";

/** The window title bar: the Topbar of frog-ui, flush for a window without a frame, with the tab at the start, the path in the center and the window buttons at the end. */
export function Titlebar() {
  const { isMaximized, minimize, toggleMaximize, close, title, statusPath } =
    useTitlebar();

  return (
    <Topbar
      flush
      data-tauri-drag-region="deep"
      className="select-none"
      brand={
        <Text
          as="span"
          size="xs"
          color="strong"
          aria-hidden
          className="font-label uppercase"
        >
          {title}
        </Text>
      }
      title={
        <StatusDot aria-hidden tone="accent">
          {statusPath}
        </StatusDot>
      }
    >
      <WindowControls
        isMaximized={isMaximized}
        onMinimize={minimize}
        onToggleMaximize={toggleMaximize}
        onClose={close}
      />
    </Topbar>
  );
}
