"use client";

import { useCallback, useState } from "react";

import type { IGameItem, IItem } from "@/core/models/items";
import { describeCommand, launchCommandOf } from "@/modules/library/rules";
import { openGame } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import type { LaunchPrompt } from "./useLaunchGame.types";

/** Opens games from any library screen, asking first when the launcher was not confirmed yet. */
export function useLaunchGame() {
  const { upsertItem } = useApp();
  const [prompt, setPrompt] = useState<LaunchPrompt | null>(null);

  const run = useCallback(
    async (game: IGameItem) => {
      setPrompt(null);
      const result = await openGame({ game, upsertItem });
      if (!result.ok) setPrompt({ game, error: result.error });
    },
    [upsertItem],
  );

  const launch = useCallback(
    (item: IItem) => {
      if (item.domain !== "games") return;
      if (item.launcherTrusted) void run(item);
      else
        setPrompt({
          game: item,
          command: describeCommand(launchCommandOf(item)),
        });
    },
    [run],
  );

  return {
    prompt,
    closePrompt: () => setPrompt(null),
    confirm: () => prompt && run(prompt.game),
    launch,
  };
}
