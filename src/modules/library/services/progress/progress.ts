import { addProgress, getMonthMinutes } from "@/core/controllers/progress";
import { minutesWatched } from "@/modules/library/rules";
import { changeItem } from "@/modules/library/services/items";
import type { ItemsResult } from "@/modules/library/services/items";

import type { LoadProgressProps, TrackProgressProps } from "./progress.types";

export async function loadMonthMinutes({
  setMonthMinutes,
}: LoadProgressProps): Promise<ItemsResult> {
  const result = await getMonthMinutes();
  if ("error" in result) return { ok: false, error: result.error };

  setMonthMinutes(result.payload);
  return { ok: true };
}

/** Saves a step made in the progress controls and records the minutes it represents. */
export async function trackProgress({
  item,
  next,
  upsertItem,
  setMonthMinutes,
}: TrackProgressProps): Promise<ItemsResult> {
  const saved = await changeItem({ item: next, upsertItem });
  if (!saved.ok) return saved;

  const minutes = minutesWatched(next) - minutesWatched(item);
  if (minutes === 0 || !saved.item.uid) return { ok: true };

  const logged = await addProgress({ itemUid: saved.item.uid, minutes });
  if ("error" in logged) return { ok: false, error: logged.error };

  return loadMonthMinutes({ setMonthMinutes });
}
