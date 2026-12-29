import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { z } from "zod";

import { pinnedSchema, shortcutPlacesSchema } from "./shortcuts.schemas";
import { IShortcutsModels } from "./shortcuts.types";

const PLAY_EVENT = "play-requested";

const getShortcutGames: IShortcutsModels["getShortcutGames"] = async () =>
  z.array(z.string()).parse(await invoke("shortcut_games"));

const getShortcutPlaces: IShortcutsModels["getShortcutPlaces"] = async (uid) =>
  shortcutPlacesSchema.parse(await invoke("shortcut_places", { uid }));

const createShortcut: IShortcutsModels["createShortcut"] = async (
  place,
  game,
) =>
  shortcutPlacesSchema.parse(await invoke("create_shortcut", { place, game }));

const removeShortcut: IShortcutsModels["removeShortcut"] = async (place, uid) =>
  shortcutPlacesSchema.parse(await invoke("remove_shortcut", { place, uid }));

const refreshShortcuts: IShortcutsModels["refreshShortcuts"] = (game) =>
  invoke("refresh_shortcuts", { game });

const forgetShortcuts: IShortcutsModels["forgetShortcuts"] = (uid) =>
  invoke("forget_shortcuts", { uid });

const pinToTaskbar: IShortcutsModels["pinToTaskbar"] = async (uid) =>
  pinnedSchema.parse(await invoke("pin_to_taskbar", { uid }));

const takePlayRequest: IShortcutsModels["takePlayRequest"] = async () =>
  z
    .string()
    .nullable()
    .parse(await invoke("take_play_request"));

const listenPlayRequests: IShortcutsModels["listenPlayRequests"] = (
  onRequest,
) => listen(PLAY_EVENT, onRequest);

export {
  createShortcut,
  forgetShortcuts,
  getShortcutGames,
  getShortcutPlaces,
  listenPlayRequests,
  pinToTaskbar,
  refreshShortcuts,
  removeShortcut,
  takePlayRequest,
};
