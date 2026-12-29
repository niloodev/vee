import { ControllerResult } from "@/core/controllers/controllers.types";
import {
  Pinned,
  ShortcutGame,
  ShortcutPlace,
  ShortcutPlaces,
} from "@/core/models/shortcuts";

import { shortcutErrors } from "./shortcuts.errors";

export type ShortcutError =
  (typeof shortcutErrors)[keyof typeof shortcutErrors];

type Result<T> = Promise<ControllerResult<T, ShortcutError>>;

export interface IShortcutsController {
  getShortcutGames: () => Result<string[]>;
  getShortcutPlaces: (uid: string) => Result<ShortcutPlaces>;
  createShortcut: (
    place: ShortcutPlace,
    game: ShortcutGame,
  ) => Result<ShortcutPlaces>;
  removeShortcut: (place: ShortcutPlace, uid: string) => Result<ShortcutPlaces>;
  refreshShortcuts: (game: ShortcutGame) => Result<null>;
  forgetShortcuts: (uid: string) => Result<null>;
  pinToTaskbar: (uid: string) => Result<Pinned>;
  takePlayRequest: () => Result<string | null>;
  listenPlayRequests: (onRequest: () => void) => Result<() => void>;
}
