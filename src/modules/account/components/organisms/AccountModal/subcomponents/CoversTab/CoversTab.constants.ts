import { messages } from "./CoversTab.messages";
import type { CoverKeyInfo } from "./subcomponents";

export const COVER_KEYS: CoverKeyInfo[] = [
  {
    source: "tmdb",
    field: "tmdbToken",
    name: "TMDB",
    about: messages.tmdb,
    steps: [messages.tmdbLogIn, messages.tmdbAsk, messages.tmdbCopy],
    maxLength: 2000,
    pattern: /eyJ[\w-]*\.[\w-]+\.[\w-]+/,
  },
  {
    source: "steamGridDb",
    field: "steamGridDbKey",
    name: "SteamGridDB",
    about: messages.grid,
    steps: [messages.gridLogIn, messages.gridCreate, messages.gridCopy],
    maxLength: 200,
  },
];
