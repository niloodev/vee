"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

import type { IGameItem, IItem } from "@/core/models/items";
import {
  canLaunch,
  describeCommand,
  launchCommandOf,
} from "@/modules/library/rules";
import {
  openGame,
  showWindow,
  watchPlayRequests,
} from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import { messages, refusals } from "./useLaunchGame.messages";
import type { LaunchPrompt } from "./useLaunchGame.types";

/** Opens games from any library screen, and the ones a Windows shortcut asks for. Asks first when the launcher was not confirmed yet. */
export function useLaunchGame() {
  const { items, library, ui, outsideLinks, upsertItem, openItem, showDomain } =
    useApp();
  const [prompt, setPrompt] = useState<LaunchPrompt | null>(null);
  const isReady = items.status === "ready";

  const run = useCallback(
    async (game: IGameItem) => {
      setPrompt(null);
      const result = await openGame({ game, upsertItem });
      if (!result.ok) setPrompt({ game, error: result.error });
      return result.ok;
    },
    [upsertItem],
  );

  /** Says whether the game opened without asking anything. */
  const start = useCallback(
    async (game: IGameItem) => {
      if (game.launcherTrusted) return run(game);
      setPrompt({ game, command: describeCommand(launchCommandOf(game)) });
      return false;
    },
    [run],
  );

  const launch = useCallback(
    (item: IItem) => {
      if (item.domain === "games") void start(item);
    },
    [start],
  );

  const playRequested = useEffectEvent(async (uid: string) => {
    const game = items.data.find(
      (item): item is IGameItem => item.domain === "games" && item.uid === uid,
    );
    if (game && canLaunch(game)) {
      if (await start(game)) return;
    } else {
      setPrompt({
        game,
        error: game
          ? refusals[game.status](game.title, uid in outsideLinks)
          : messages.gone,
      });
    }
    // The window can be hidden next to the clock, and there is something to answer or to read.
    await showWindow();
  });

  useEffect(() => {
    if (!isReady) return;
    return watchPlayRequests((uid) => void playRequested(uid));
  }, [isReady]);

  const promptId = prompt?.game?.id;
  const canSeeGame =
    promptId !== undefined &&
    promptId !== library.openItemId &&
    // Going to the game would throw away what is being written.
    library.editor === null &&
    !ui.accountModalOpen;

  /** A shortcut can bring the window on any screen. */
  const seeGame = () => {
    if (promptId === undefined) return;
    setPrompt(null);
    showDomain("games");
    openItem(promptId);
  };

  return {
    prompt,
    seeGame: canSeeGame ? seeGame : undefined,
    closePrompt: () => setPrompt(null),
    confirm: () => prompt?.game && run(prompt.game),
    launch,
  };
}
