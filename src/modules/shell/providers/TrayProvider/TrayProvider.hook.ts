"use client";

import { useEffect } from "react";

import { updateTray } from "@/modules/shell/services";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./TrayProvider.messages";

/** Without an account, closing the window ends Vee: there is nothing to keep working. */
export function useTrayProvider() {
  const t = useText();
  const { account } = useApp();
  const staysOpen = account.data?.staysOpen ?? false;
  const openLabel = t(messages.open);
  const quitLabel = t(messages.quit);

  useEffect(() => {
    void updateTray(staysOpen, openLabel, quitLabel);
  }, [staysOpen, openLabel, quitLabel]);
}
