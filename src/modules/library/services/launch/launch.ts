import { launchGame } from "@/core/controllers/launcher";
import { launchCommandOf } from "@/modules/library/rules";
import { changeItem } from "@/modules/library/services/items";
import type { ItemsResult } from "@/modules/library/services/items";

import type { LaunchProps } from "./launch.types";

/** Opens the game, then remembers when it was played and that its launcher was confirmed. */
export async function openGame({
  game,
  defaults,
  upsertItem,
}: LaunchProps): Promise<ItemsResult> {
  const prepared = launchCommandOf(game, defaults);
  if (!prepared.ok) return prepared;

  const launched = await launchGame(prepared.command);
  if ("error" in launched) return { ok: false, error: launched.error };

  const saved = await changeItem({
    item: {
      ...game,
      launcherTrusted: true,
      lastPlayed: new Date().toISOString(),
    },
    upsertItem,
  });
  return saved.ok ? { ok: true } : saved;
}
