"use client";

import { useApp } from "@/modules/shell/store/appSlice";

export function useLanguageProvider() {
  const { account, ui } = useApp();

  return { preference: ui.previewLanguage ?? account.data?.language ?? "" };
}
