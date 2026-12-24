"use client";

import { useCallback, useMemo, useState } from "react";

import type { IGameItem, IItem } from "@/core/models/items";
import { describeCommand, launchCommandOf } from "@/modules/library/rules";
import { openGame } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import type { LaunchPrompt } from "./useLaunchGame.types";

/** Opens games from any library screen, asking first when the launcher was not confirmed yet. */
export function useLaunchGame() {
  const { account, upsertItem } = useApp();
  const [prompt, setPrompt] = useState<LaunchPrompt | null>(null);
  const emulator = account.data?.emulator ?? "";
  const emulatorArgs = account.data?.emulatorArgs ?? "";
  const defaults = useMemo(
    () => ({ emulator, emulatorArgs }),
    [emulator, emulatorArgs],
  );

  const run = useCallback(
    async (game: IGameItem) => {
      setPrompt(null);
      const result = await openGame({ game, defaults, upsertItem });
      if (!result.ok) setPrompt({ game, error: result.error });
    },
    [defaults, upsertItem],
  );

  const launch = useCallback(
    (item: IItem) => {
      if (item.domain !== "games") return;
      const prepared = launchCommandOf(item, defaults);
      if (item.launcherTrusted || !prepared.ok) void run(item);
      else
        setPrompt({ game: item, command: describeCommand(prepared.command) });
    },
    [defaults, run],
  );

  return {
    prompt,
    closePrompt: () => setPrompt(null),
    confirm: () => prompt && run(prompt.game),
    launch,
  };
}
