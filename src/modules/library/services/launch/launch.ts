import { launchGame } from "@/core/controllers/launcher";
import { isSameLaunch, launchCommandOf } from "@/modules/library/rules";
import { changeItem } from "@/modules/library/services/items";
import type { ItemsResult } from "@/modules/library/services/items";

import type { LaunchProps } from "./launch.types";

/** Opens the game, then remembers when it was played and that its launcher was confirmed. */
export async function openGame({
  game,
  upsertItem,
}: LaunchProps): Promise<ItemsResult> {
  const launched = await launchGame({
    ...launchCommandOf(game),
    uid: game.uid,
  });
  if ("error" in launched) return { ok: false, error: launched.error };

  if (!game.id) return { ok: true };
  const saved = await changeItem({
    id: game.id,
    change: (current) =>
      current.domain === "games"
        ? {
            ...current,
            launcherTrusted:
              current.launcherTrusted || isSameLaunch(current, game),
            lastPlayed: new Date().toISOString(),
          }
        : current,
    upsertItem,
  });
  return saved.ok ? { ok: true } : saved;
}
