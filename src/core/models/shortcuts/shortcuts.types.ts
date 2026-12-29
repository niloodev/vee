import { z } from "zod";

import {
  pinnedSchema,
  shortcutGameSchema,
  shortcutPlaceSchema,
  shortcutPlacesSchema,
} from "./shortcuts.schemas";

export type ShortcutPlace = z.infer<typeof shortcutPlaceSchema>;
export type ShortcutPlaces = z.infer<typeof shortcutPlacesSchema>;
export type ShortcutGame = z.infer<typeof shortcutGameSchema>;
export type Pinned = z.infer<typeof pinnedSchema>;

export interface IShortcutsModels {
  getShortcutGames: () => Promise<string[]>;
  getShortcutPlaces: (uid: string) => Promise<ShortcutPlaces>;
  createShortcut: (
    place: ShortcutPlace,
    game: ShortcutGame,
  ) => Promise<ShortcutPlaces>;
  removeShortcut: (
    place: ShortcutPlace,
    uid: string,
  ) => Promise<ShortcutPlaces>;
  refreshShortcuts: (game: ShortcutGame) => Promise<void>;
  forgetShortcuts: (uid: string) => Promise<void>;
  pinToTaskbar: (uid: string) => Promise<Pinned>;
  takePlayRequest: () => Promise<string | null>;
  listenPlayRequests: (onRequest: () => void) => Promise<() => void>;
}
