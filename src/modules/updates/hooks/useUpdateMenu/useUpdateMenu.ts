"use client";

import { toast } from "@niloodev/frog-ui";
import type { MenuEntry } from "@niloodev/frog-ui";
import { createElement } from "react";

import { useNewsNotice } from "@/modules/updates/hooks/useNewsNotice";
import { useUpdates } from "@/modules/updates/hooks/useUpdates";
import { updateMessages } from "@/modules/updates/updates.messages";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./useUpdateMenu.messages";

/** The entry about updates in the menus of the profile and of the side bar. Empty when this copy does not update itself. */
export function useUpdateMenu(): MenuEntry[] {
  const t = useText();
  const { app, state, update, check, openDialog } = useUpdates();
  const showNewsNotice = useNewsNotice();
  if (!app?.canUpdate) return [];

  if (update)
    return [
      {
        label: t(messages.updateTo(update.version)),
        icon: createElement(Icon, { name: "download", size: 15 }),
        onSelect: openDialog,
      },
    ];

  const checkAndTell = async () => {
    const waiting = toast({
      title: t(updateMessages.checking),
      tone: "info",
      duration: Infinity,
    });
    const result = await check();
    toast.dismiss(waiting);
    if (!result.ok) toast({ title: t(result.error), tone: "danger" });
    else if (result.update) {
      if (document.querySelector("dialog[open]"))
        showNewsNotice(result.update.version);
      else openDialog();
    } else toast({ title: t(updateMessages.current), tone: "success" });
  };
  const isChecking = state.status === "checking";
  return [
    {
      label: t(isChecking ? updateMessages.checking : messages.check),
      icon: createElement(Icon, { name: "refresh", size: 15 }),
      disabled: isChecking,
      onSelect: checkAndTell,
    },
  ];
}
