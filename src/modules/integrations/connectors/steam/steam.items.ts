import type { IGameItem, IItem } from "@/core/models/items";
import {
  fillGame,
  keysOf,
  place,
  readState,
  withTime,
} from "@/modules/integrations/connectors/games";
import type {
  ChangeOptions,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { createBlankItem, hasLaunchData } from "@/modules/library/rules";

import { isRecompLauncher } from "../connectors.utils";

const STEAM_LINK = /^steam:\/\/(?:rungameid|run|launch)\/(\d+)/i;

const linkTo = (id: string) => `steam://rungameid/${id}`;

const idIn = (launcher: string) => STEAM_LINK.exec(launcher)?.[1];

/** A link of Steam already says which game it is: another one with the same name is another game. So is a port that RecompLauncher opens. */
export const itemKeys = (item: IItem) => {
  if (item.domain !== "games" || item.gameType !== "Native") return [];
  if (isRecompLauncher(item.launcher)) return [];
  const id = idIn(item.launcher);
  return keysOf(id, id ? "" : item.title);
};

/** The link is made here from a number and needs no confirmation, but arguments that were already there still do. */
const fill = (
  item: IGameItem,
  id: string,
  details: TitleDetails,
): IGameItem => ({
  ...fillGame(item, details),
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
