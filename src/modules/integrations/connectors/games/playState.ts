/** What a service knows about the person and a game. */
export interface PlayState {
  minutes: number;
  /** Seconds since 1970, or zero. */
  lastPlayed: number;
  isInstalled: boolean;
}

/** Steam came out in 2003. What it dates before that is a game played when it did not keep dates. */
const FIRST_DATE = 1_000_000_000;
const A_DAY = 24 * 60 * 60;

/** The last time only goes forward, so a date from the future would stay forever. */
const isPossible = (date: number) =>
  date > FIRST_DATE && date < Date.now() / 1000 + A_DAY;

const NOTHING: PlayState = { minutes: 0, lastPlayed: 0, isInstalled: false };

/** Anything else that makes the item be looked at again when it changes goes in `rest`. */
export const writeState = (
  { minutes, lastPlayed, isInstalled }: PlayState,
  ...rest: string[]
) => JSON.stringify([minutes, lastPlayed, isInstalled, ...rest]);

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
  ...sources: (Pick<PlayState, "minutes" | "lastPlayed"> | undefined)[]
): PlayState => ({
  minutes: Math.max(0, ...sources.map((source) => source?.minutes ?? 0)),
  lastPlayed: Math.max(
    0,
    ...sources.map((source) => source?.lastPlayed ?? 0).filter(isPossible),
  ),
  isInstalled,
});
