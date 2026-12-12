"use client";

import { useEffect } from "react";

import { useApp } from "@/modules/shell/store/appSlice";
import { applyAccent } from "@/shared/utils";

export function useThemeProvider() {
  const { account } = useApp();
  const mediaColor = account.data?.mediaColor ?? "";
  const gamesColor = account.data?.gamesColor ?? "";

  useEffect(() => {
    applyAccent("media", mediaColor);
    applyAccent("games", gamesColor);
  }, [mediaColor, gamesColor]);
}
