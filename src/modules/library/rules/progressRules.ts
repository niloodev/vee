import type { IMediaItem } from "@/core/models/items";
import { TYPE_LABELS, unitLabel } from "@/modules/library/library.messages";
import { untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import { messages } from "./progressRules.messages";

const statusFor = (item: IMediaItem, value: number, epMinute: number) => {
  if (item.total > 0 && value >= item.total) return "completed";
  if (value > 0 || epMinute > 0) return "watching";
  return item.status === "completed" ? "backlog" : item.status;
};

const moveTo = (
  item: IMediaItem,
  value: number,
  epMinute: number,
): IMediaItem => ({
  ...item,
  value,
  epMinute,
  status: statusFor(item, value, epMinute),
});

const clampValue = (item: IMediaItem, value: number) =>
  Math.max(0, item.total > 0 ? Math.min(item.total, value) : value);

/** Minutes watched so far. Episodes with no known length count as zero. */
export const minutesWatched = (item: IMediaItem) =>
  item.type === "Film"
    ? item.value
    : item.epDuration > 0
      ? item.value * item.epDuration + item.epMinute
      : 0;

export const stepEpisodes = (item: IMediaItem, episodes: number) =>
  moveTo(item, clampValue(item, item.value + episodes), 0);

/** Moves the position by minutes, crossing to the next or the previous episode when needed. */
export const stepMinutes = (item: IMediaItem, minutes: number): IMediaItem => {
  if (item.type === "Film")
    return moveTo(item, clampValue(item, item.value + minutes), 0);

  if (item.epDuration === 0)
    return moveTo(item, item.value, Math.max(0, item.epMinute + minutes));

  const limit = item.total > 0 ? item.total * item.epDuration : Infinity;
  const position = Math.min(limit, Math.max(0, minutesWatched(item) + minutes));
  return moveTo(
    item,
    Math.floor(position / item.epDuration),
    position % item.epDuration,
  );
};

export const finishFilm = (item: IMediaItem): IMediaItem => ({
  ...item,
  value: item.total > 0 ? item.total : item.value,
  status: "completed",
});

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
};

export const progressLabel = (item: IMediaItem): Message => {
  if (item.type === "Film")
    return item.total > 0
      ? untranslated(formatMinutes(item.total))
      : TYPE_LABELS.Film;
  if (item.total > 0)
    return item.value < item.total
      ? messages.next(item.value + 1, item.total)
      : messages.all(item.total, unitLabel(item.unit, item.total));
  return item.value > 0
    ? messages.soFar(item.value, unitLabel(item.unit, item.value))
    : messages.notStarted;
};
