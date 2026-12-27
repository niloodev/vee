import type { SteamGame } from "@/core/models/steam";

/** What Steam knows about the person and a game. */
export interface PlayState {
  minutes: number;
  /** Seconds since 1970, or zero. */
  lastPlayed: number;
  isInstalled: boolean;
}

/** Steam came out in 2003. What it dates before that is a game played when it did not keep dates. */
const FIRST_DATE = 1_000_000_000;

const NOTHING: PlayState = { minutes: 0, lastPlayed: 0, isInstalled: false };

export const writeState = ({ minutes, lastPlayed, isInstalled }: PlayState) =>
  JSON.stringify([minutes, lastPlayed, isInstalled]);

export const readState = (text: string | null | undefined): PlayState => {
  if (!text) return NOTHING;
  try {
    const [minutes, lastPlayed, isInstalled] = JSON.parse(text) as unknown[];
    return {
      minutes: Number(minutes) || 0,
      lastPlayed: Number(lastPlayed) || 0,
      isInstalled: isInstalled === true,
    };
  } catch {
    return NOTHING;
  }
};

/** The time played only grows. This computer, the account and the last sync can each be ahead of the others. */
export const joinStates = (
  isInstalled: boolean,
  ...sources: (Pick<SteamGame, "minutes" | "lastPlayed"> | undefined)[]
): PlayState => ({
  minutes: Math.max(0, ...sources.map((source) => source?.minutes ?? 0)),
  lastPlayed: Math.max(
    0,
    ...sources
      .map((source) => source?.lastPlayed ?? 0)
      .filter((date) => date > FIRST_DATE),
  ),
  isInstalled,
});
