import {
  createShortcut,
  forgetShortcuts,
  getShortcutGames,
  getShortcutPlaces,
  listenPlayRequests,
  pinToTaskbar,
  refreshShortcuts,
  removeShortcut,
  takePlayRequest,
} from "@/core/controllers/shortcuts";
import type { IGameItem, IItem } from "@/core/models/items";
import { ICON_SIZES } from "@/core/models/shortcuts";
import type { ShortcutGame, ShortcutPlace } from "@/core/models/shortcuts";
import type { ItemsResult } from "@/modules/library/services/items";
import { drawSquares } from "@/shared/utils";

import type { PinResult, PlacesResult } from "./shortcuts.types";

export { showWindow } from "@/core/controllers/tray";

/** Hands over each game a Windows shortcut asks for, the one that opened Vee included. Returns how to stop. */
export function watchPlayRequests(onRequest: (uid: string) => void) {
  let stop: (() => void) | undefined;
  let isOver = false;

  const take = async () => {
    if (isOver) return;
    const request = await takePlayRequest();
    if (!("error" in request) && request.payload !== null)
      onRequest(request.payload);
  };

  // Listens first: a request that arrives in between is still there to be taken.
  void listenPlayRequests(() => void take()).then((listening) => {
    if (!("error" in listening)) {
      if (isOver) listening.payload();
      else stop = listening.payload;
    }
    return take();
  });

  return () => {
    isOver = true;
    stop?.();
  };
}

/** The icon of the game, or its cover cut in the middle. Without both, or with one that does not open, the icon of Vee stands for it. */
const describeShortcut = async (game: IGameItem): Promise<ShortcutGame> => {
  const source = game.icon || game.cover;
  const icons = source
    ? await drawSquares(source, ICON_SIZES, game.icon === "").catch(() => [])
    : [];
  return { uid: game.uid ?? "", title: game.title, icons };
};

export async function findShortcuts(game: IGameItem): Promise<PlacesResult> {
  const result = await getShortcutPlaces(game.uid ?? "");
  return "error" in result
    ? { ok: false, error: result.error }
    : { ok: true, places: result.payload };
}

export async function switchShortcut(
  game: IGameItem,
  place: ShortcutPlace,
  isOn: boolean,
): Promise<PlacesResult> {
  const result = isOn
    ? await createShortcut(place, await describeShortcut(game))
    : await removeShortcut(place, game.uid ?? "");
  return "error" in result
    ? { ok: false, error: result.error }
    : { ok: true, places: result.payload };
}

/** Windows only pins what is in the Start menu, so the shortcut goes there first. */
export async function pinShortcut(game: IGameItem): Promise<PinResult> {
  const created = await switchShortcut(game, "startMenu", true);
  if (!created.ok) return created;

  const pinned = await pinToTaskbar(game.uid ?? "");
  if ("error" in pinned)
    return { ok: true, pinned: "unavailable", places: created.places };

  const found = await findShortcuts(game);
  return {
    ok: true,
    pinned: pinned.payload,
    places: found.ok ? found.places : created.places,
  };
}

const gamesOf = (items: IItem[]) =>
  items.filter((item): item is IGameItem => item.domain === "games");

const looksTheSame = (game: IGameItem, before: IGameItem | undefined) =>
  before !== undefined &&
  before.title === game.title &&
  before.icon === game.icon &&
  before.cover === game.cover;

let lastChange: Promise<unknown> = Promise.resolve();

const inTurn = <Result>(change: () => Promise<Result>): Promise<Result> => {
  const result = lastChange.then(change);
  lastChange = result.catch(() => {});
  return result;
};

/** A game the person deleted takes its shortcuts with it. A library that was cleared or replaced can come back, and keeps them. */
export async function forgetGame({ uid }: IGameItem): Promise<ItemsResult> {
  const result = await inTurn(() => forgetShortcuts(uid ?? ""));
  return "error" in result ? { ok: false, error: result.error } : { ok: true };
}

/** Takes what changed in the library to the shortcuts there are. Without `before`, looks at every one of them. */
export function syncShortcuts(
  items: IItem[],
  before: IItem[] | null,
): Promise<void> {
  const known = new Map(gamesOf(before ?? []).map((game) => [game.uid, game]));
  const changed = gamesOf(items).filter(
    (game) =>
      before === null ||
      (known.has(game.uid) && !looksTheSame(game, known.get(game.uid))),
  );
  if (changed.length === 0) return Promise.resolve();

  return inTurn(async () => {
    const found = await getShortcutGames();
    if ("error" in found) return;
    const withShortcut = new Set(found.payload);
    for (const game of changed) {
      if (withShortcut.has(game.uid ?? ""))
        await refreshShortcuts(await describeShortcut(game));
    }
  });
}
