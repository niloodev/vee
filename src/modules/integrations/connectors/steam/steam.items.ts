import { MAX_COUNT } from "@/core/models/items";
import type { IGameItem, IItem } from "@/core/models/items";
import { EXACT } from "@/modules/integrations/engine";
import type {
  ChangeOptions,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { createBlankItem, hasLaunchData } from "@/modules/library/rules";

import { plain } from "../connectors.utils";
import { readState } from "./state";
import type { PlayState } from "./state";

const STEAM_LINK = /^steam:\/\/(?:rungameid|run|launch)\/(\d+)/i;

const linkTo = (id: string) => `steam://rungameid/${id}`;

const idIn = (launcher: string) => STEAM_LINK.exec(launcher)?.[1];

export const keysOf = (id: string | undefined, title: string) => {
  const name = plain(title);
  return [...(id ? [`${EXACT}${id}`] : []), ...(name ? [`title:${name}`] : [])];
};

/** A link of Steam already says which game it is: another one with the same name is another game. */
export const itemKeys = (item: IItem) => {
  if (item.domain !== "games" || item.gameType !== "Native") return [];
  const id = idIn(item.launcher);
  return keysOf(id, id ? "" : item.title);
};

const later = (current: string, seconds: number) =>
  seconds * 1000 > (Date.parse(current) || 0)
    ? new Date(seconds * 1000).toISOString()
    : current;

/** An archived game stays archived, and goes back to the right place when restored. */
const place = (item: IGameItem, isInstalled: boolean): IGameItem => {
  const status = isInstalled ? "installed" : "uninstalled";
  return item.status === "archived"
    ? { ...item, prevStatus: status }
    : { ...item, status };
};

const withTime = (
  item: IGameItem,
  { minutes, lastPlayed }: PlayState,
): IGameItem => ({
  ...item,
  playtime: Math.min(MAX_COUNT, Math.max(item.playtime, minutes)),
  lastPlayed: later(item.lastPlayed, lastPlayed),
});

/** Fills what is empty, so nothing the person wrote is lost. The link is made here from a number and needs no confirmation, but arguments that were already there still do. */
const fill = (
  item: IGameItem,
  id: string,
  details: TitleDetails,
): IGameItem => ({
  ...item,
  year: item.year ?? details.year,
  genres: item.genres.length > 0 ? item.genres : details.genres,
  developer: item.developer || details.developer,
  publisher: item.publisher || details.publisher,
  description: item.description || details.summary,
  cover: item.cover || details.cover,
  banner: item.banner || details.banner,
  icon: item.icon || details.icon,
  ...(item.launcher === "" && {
    launcher: linkTo(id),
    launcherTrusted: item.launcherTrusted || !hasLaunchData(item),
  }),
});

export const changeItem = (
  item: IItem,
  { title, details, before }: ChangeOptions,
): IItem => {
  if (item.domain !== "games") return item;
  const id = title.externalId;
  const now = readState(title.seen);
  const known = withTime(before === null ? fill(item, id, details) : item, now);
  const isMoved =
    before === null || readState(before).isInstalled !== now.isInstalled;
  // A game the person opens another way is not in the hands of Steam.
  return isMoved && idIn(known.launcher) === id
    ? place(known, now.isInstalled)
    : known;
};

export const createItem = (
  title: RemoteTitle,
  details: TitleDetails | null,
): IItem => {
  const blank = createBlankItem("games") as IGameItem;
  const item: IGameItem = {
    ...blank,
    title: details?.title || title.name,
    launcher: linkTo(title.externalId),
    launcherTrusted: true,
  };
  const now = readState(title.seen);
  const filled = details ? fill(item, title.externalId, details) : item;
  return place(withTime(filled, now), now.isInstalled);
};
