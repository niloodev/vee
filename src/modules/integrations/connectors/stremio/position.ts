import type { IMediaItem } from "@/core/models/items";
import type { StremioMeta } from "@/core/models/stremio";

import type { WatchState } from "./state";
import { inOrderOf, readWatched } from "./watched";

export interface Position {
  value: number;
  epMinute: number;
  isDone: boolean;
  /** The episode is not one that counts, such as a special: the marks only say how far the person got. */
  isAtLeast?: boolean;
}

const HOURS_AND_MINUTES = /(?:(\d+)\s*h\w*)?\s*(?:(\d+)\s*(?:m\w*)?)?/i;

/** Addons write a length as "45 min", "1h 30min" or "24". */
export const minutesOf = (runtime: string) => {
  const [, hours = 0, minutes = 0] =
    HOURS_AND_MINUTES.exec(runtime.trim()) ?? [];
  return Number(hours) * 60 + Number(minutes);
};

/** The regular episodes. The specials do not count, unless there is nothing else. */
export const episodesOf = (meta: StremioMeta) => {
  const videos = inOrderOf(meta.videos);
  const regular = videos.filter(({ season }) => season !== 0);
  return regular.length > 0 ? regular : videos;
};

const filmPosition = (
  { minutes, isWatched }: WatchState,
  total: number,
): Position => ({
  value: isWatched && total > 0 ? total : minutes,
  epMinute: 0,
  isDone: isWatched,
});

/** The episode being watched counts the ones before it, for who began the series somewhere else. */
const seriesPosition = async (
  state: WatchState,
  meta: StremioMeta,
): Promise<Position> => {
  const watched = await readWatched(state.watched, inOrderOf(meta.videos));
  const episodes = episodesOf(meta);
  const current = episodes.findIndex(({ id }) => id === state.video);
  const isCurrentWatched = watched.has(state.video);
  const reached = current < 0 ? 0 : isCurrentWatched ? current + 1 : current;
  const marked = episodes.findLastIndex(({ id }) => watched.has(id)) + 1;
  const value = Math.max(reached, marked);
  return {
    value,
    epMinute: value === current && !isCurrentWatched ? state.minutes : 0,
    isDone: episodes.length > 0 && value === episodes.length,
    isAtLeast: state.video !== "" && current < 0,
  };
};

export const positionOf = (
  type: IMediaItem["type"],
  state: WatchState,
  meta: StremioMeta,
  total: number,
) =>
  type === "Film"
    ? Promise.resolve(filmPosition(state, total))
    : seriesPosition(state, meta);

/** Which one is further in the title. */
export const compare = (
  a: Pick<Position, "value" | "epMinute">,
  b: Pick<Position, "value" | "epMinute">,
) => a.value - b.value || a.epMinute - b.epMinute;
