import { addProgress, getMonthMinutes } from "@/core/controllers/progress";
import { isMedia } from "@/modules/library/library.utils";
import { minutesWatched } from "@/modules/library/rules";
import { changeItem } from "@/modules/library/services/items";
import type { ItemsResult } from "@/modules/library/services/items";

import type {
  LoadProgressProps,
  TrackProgressProps,
  TrackProgressResult,
} from "./progress.types";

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
  id,
  step,
  countMinutes = (minutes) => minutes,
  upsertItem,
  setMonthMinutes,
}: TrackProgressProps): Promise<TrackProgressResult> {
  const saved = await changeItem({
    id,
    change: (current) => (isMedia(current) ? step(current) : current),
    upsertItem,
  });
  if (!saved.ok) return saved;

  const { item, previous } = saved;
  if (!isMedia(item) || !isMedia(previous) || !item.uid) return saved;

  // A length that was only filled in now is not time watched.
  const measured = {
    ...previous,
    epDuration: previous.epDuration || item.epDuration,
  };
  const minutes = countMinutes(minutesWatched(item) - minutesWatched(measured));
  if (minutes === 0) return saved;

  const logged = await addProgress({ itemUid: item.uid, minutes });
  if ("error" in logged) return { ok: false, error: logged.error };

  await loadMonthMinutes({ setMonthMinutes });
  return saved;
}
