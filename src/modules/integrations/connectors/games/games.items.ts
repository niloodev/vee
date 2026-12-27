import { MAX_COUNT } from "@/core/models/items";
import type { IGameItem } from "@/core/models/items";
import { EXACT } from "@/modules/integrations/engine";
import type { TitleDetails } from "@/modules/integrations/integrations.types";

import { plain } from "../connectors.utils";
import type { PlayState } from "./playState";

/** The id says for sure which game it is; the name is a guess. */
export const keysOf = (id: string | undefined, title: string) => {
  const name = plain(title);
  return [...(id ? [`${EXACT}${id}`] : []), ...(name ? [`title:${name}`] : [])];
};

const later = (current: string, seconds: number) =>
  seconds * 1000 > (Date.parse(current) || 0)
    ? new Date(seconds * 1000).toISOString()
    : current;

/** An archived game stays archived, and goes back to the right place when restored. */
export const place = (item: IGameItem, isInstalled: boolean): IGameItem => {
  const status = isInstalled ? "installed" : "uninstalled";
  return item.status === "archived"
    ? { ...item, prevStatus: status }
    : { ...item, status };
};

/** The hours and the last time only go forward. */
export const withTime = (
  item: IGameItem,
  { minutes, lastPlayed }: PlayState,
): IGameItem => ({
  ...item,
  playtime: Math.min(MAX_COUNT, Math.max(item.playtime, minutes)),
  lastPlayed: later(item.lastPlayed, lastPlayed),
});

/** Fills what is empty, so nothing the person wrote is lost. */
export const fillGame = (
  item: IGameItem,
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
});
