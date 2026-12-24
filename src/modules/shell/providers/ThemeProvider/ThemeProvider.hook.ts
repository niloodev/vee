"use client";

import { useLayoutEffect } from "react";

import { useApp } from "@/modules/shell/store/appSlice";
import { applyAccent } from "@/shared/utils";

/** Before the paint: the library opens on the same frame the account loads, already in its colors. */
export function useThemeProvider() {
  const { account } = useApp();
  const mediaColor = account.data?.mediaColor ?? "";
  const gamesColor = account.data?.gamesColor ?? "";

  useLayoutEffect(() => {
    applyAccent("media", mediaColor);
    applyAccent("games", gamesColor);
  }, [mediaColor, gamesColor]);
}
