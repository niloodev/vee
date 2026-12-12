"use client";

import { useState } from "react";

import type { IGameItem, IItem } from "@/core/models/items";
import { describeCommand, launchCommandOf } from "@/modules/library/rules";
import { openGame } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import type { LaunchPrompt } from "./useLaunchGame.types";

/** Opens games from any library screen, asking first when the launcher was not confirmed yet. */
export function useLaunchGame() {
  const { account, upsertItem } = useApp();
  const [prompt, setPrompt] = useState<LaunchPrompt | null>(null);
  const defaults = {
    emulator: account.data?.emulator ?? "",
    emulatorArgs: account.data?.emulatorArgs ?? "",
  };

  const run = async (game: IGameItem) => {
    setPrompt(null);
    const result = await openGame({ game, defaults, upsertItem });
    if (!result.ok) setPrompt({ game, error: result.error });
  };

  return {
    prompt,
    closePrompt: () => setPrompt(null),
    confirm: () => prompt && run(prompt.game),
    launch: (item: IItem) => {
      if (item.domain !== "games") return;
      const prepared = launchCommandOf(item, defaults);
      if (item.launcherTrusted || !prepared.ok) run(item);
      else
        setPrompt({ game: item, command: describeCommand(prepared.command) });
    },
  };
}
