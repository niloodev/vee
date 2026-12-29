"use client";

import { createElement, useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";
import { Icon } from "@/shared/components/atoms";
import type { IconName } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";

import { messages } from "./Titlebar.messages";

const icon = (name: IconName, size = 14) => createElement(Icon, { name, size });

export function useTitlebar() {
  const t = useText();
  const [isMaximized, setIsMaximized] = useState(false);
  const { activeModule, activeTabId } = useActiveModule();

  useEffect(() => {
    const appWindow = getCurrentWindow();

    appWindow.isMaximized().then(setIsMaximized);

    const unlisten = appWindow.onResized(() => {
      appWindow.isMaximized().then(setIsMaximized);
    });

    return () => {
      unlisten.then((f) => f());
    };
  }, []);

  const minimize = () => getCurrentWindow().minimize();
  const toggleMaximize = () => getCurrentWindow().toggleMaximize();
  const close = () => getCurrentWindow().close();

  const menu: MenuContent = {
    label: t(messages.window),
    items: [
      {
        label: t(isMaximized ? messages.restore : messages.maximize),
        icon: isMaximized ? icon("restore", 14) : icon("square", 12),
        onSelect: toggleMaximize,
      },
      {
        label: t(messages.minimize),
        icon: icon("minus"),
        onSelect: minimize,
      },
      { type: "separator" },
      {
        label: t(messages.close),
        icon: icon("x"),
        shortcut: "Alt+F4",
        onSelect: close,
      },
    ],
  };

  return {
    menu,
    isMaximized,
    minimize,
    toggleMaximize,
    close,
    title: `vee · ${activeTabId}.sh`,
    statusPath: `~/vee/${activeModule.domain}/${activeTabId}`,
  };
}
