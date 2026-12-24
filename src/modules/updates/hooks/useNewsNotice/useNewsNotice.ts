"use client";

import { toast } from "@niloodev/frog-ui";

import { useApp } from "@/modules/shell/store/appSlice";
import { updateMessages } from "@/modules/updates/updates.messages";
import { useText } from "@/shared/i18n";

let shown: number | null = null;

export const hideNewsNotice = () => {
  if (shown !== null) toast.dismiss(shown);
  shown = null;
};

/** Tells about a new version, with the way to its news. There is only one of these at a time. */
export function useNewsNotice() {
  const t = useText();
  const { setUpdateDialogOpen } = useApp();

  return (version: string) => {
    hideNewsNotice();
    shown = toast({
      title: t(updateMessages.available(version)),
      tone: "info",
      action: {
        label: t(updateMessages.seeNews),
        onClick: () => setUpdateDialogOpen(true),
      },
    });
  };
}
