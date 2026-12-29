import * as models from "@/core/models/shortcuts";

import { shortcutErrors } from "./shortcuts.errors";
import { IShortcutsController, ShortcutError } from "./shortcuts.types";

/** The native side answers with the name of the error. Anything else becomes the one of the action. */
const attempt = async <T>(
  act: () => Promise<T>,
  fallback: ShortcutError,
): Promise<{ message: string; payload: T } | { error: ShortcutError }> => {
  try {
    return { message: "Done", payload: await act() };
  } catch (error) {
    console.error("shortcuts failed:", error);
    return {
      error:
        typeof error === "string" && error in shortcutErrors
          ? shortcutErrors[error as keyof typeof shortcutErrors]
          : fallback,
    };
  }
};

const nothing = async (act: Promise<void>) => {
  await act;
  return null;
};

export const getShortcutGames: IShortcutsController["getShortcutGames"] = () =>
  attempt(models.getShortcutGames, shortcutErrors.notRead);

export const getShortcutPlaces: IShortcutsController["getShortcutPlaces"] = (
  uid,
) => attempt(() => models.getShortcutPlaces(uid), shortcutErrors.notRead);

export const createShortcut: IShortcutsController["createShortcut"] = async (
  place,
  game,
) => {
  const parsed = models.shortcutGameSchema.safeParse(game);
  if (!parsed.success) return { error: shortcutErrors.unsupported };
  return attempt(
    () => models.createShortcut(place, parsed.data),
    shortcutErrors.notSaved,
  );
};

export const removeShortcut: IShortcutsController["removeShortcut"] = (
  place,
  uid,
) =>
  attempt(() => models.removeShortcut(place, uid), shortcutErrors.notRemoved);

export const refreshShortcuts: IShortcutsController["refreshShortcuts"] =
  async (game) => {
    const parsed = models.shortcutGameSchema.safeParse(game);
    if (!parsed.success) return { error: shortcutErrors.unsupported };
    return attempt(
      () => nothing(models.refreshShortcuts(parsed.data)),
      shortcutErrors.notSaved,
    );
  };

export const forgetShortcuts: IShortcutsController["forgetShortcuts"] = (uid) =>
  attempt(
    () => nothing(models.forgetShortcuts(uid)),
    shortcutErrors.notRemoved,
  );

export const pinToTaskbar: IShortcutsController["pinToTaskbar"] = (uid) =>
  attempt(() => models.pinToTaskbar(uid), shortcutErrors.notSaved);

export const takePlayRequest: IShortcutsController["takePlayRequest"] = () =>
  attempt(models.takePlayRequest, shortcutErrors.notRead);

export const listenPlayRequests: IShortcutsController["listenPlayRequests"] = (
  onRequest,
) =>
  attempt(() => models.listenPlayRequests(onRequest), shortcutErrors.notRead);
