import type { StremioTitle } from "@/core/models/stremio";

export const MINUTE = 60_000;

/** The part of a title that tells where the person is. It is what a link remembers. */
export interface WatchState {
  lastWatched: string;
  video: string;
  watched: string;
  minutes: number;
  isWatched: boolean;
}

export const stateOf = ({ state }: StremioTitle): WatchState => ({
  lastWatched: state.lastWatched,
  video: state.video_id,
  watched: state.watched,
  minutes: Math.floor(state.timeOffset / MINUTE),
  isWatched: state.flaggedWatched || state.timesWatched > 0,
});

export const writeState = (state: WatchState) =>
  JSON.stringify([
    state.lastWatched,
    state.video,
    state.watched,
    state.minutes,
    state.isWatched,
  ]);

/** Null for a text that is not a state, such as the empty one of a title nobody could describe yet. */
export const readState = (text: string): WatchState | null => {
  try {
    const [lastWatched, video, watched, minutes, isWatched] = JSON.parse(text);
    return {
      lastWatched: String(lastWatched),
      video: String(video),
      watched: String(watched),
      minutes: Number(minutes) || 0,
      isWatched: Boolean(isWatched),
    };
  } catch {
    return null;
  }
};

/** Time that passed between two states. From a title never opened before, only what the player says. */
export const minutesBetween = (before: string, after: string) => {
  const [from, to] = [readState(before), readState(after)];
  if (!from || !to) return 0;
  const passed =
    (Date.parse(to.lastWatched) - Date.parse(from.lastWatched)) / MINUTE;
  if (Number.isNaN(passed)) return from.lastWatched ? 0 : to.minutes;
  return Math.max(0, Math.round(passed));
};
