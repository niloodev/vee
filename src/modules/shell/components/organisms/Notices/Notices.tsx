"use client";

import { Toaster } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";

/** The one place where the notices of the app show up, from `toast()` anywhere. */
export function Notices() {
  const t = useText();
  return (
    <Toaster
      placement="top-center"
      label={t(frogMessages.notices)}
      dismissLabel={t(frogMessages.dismiss)}
    />
  );
}
