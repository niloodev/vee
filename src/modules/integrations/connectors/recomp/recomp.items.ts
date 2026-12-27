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
import {
  createBlankItem,
  hasLaunchData,
  splitArgs,
} from "@/modules/library/rules";

import { isRecompLauncher } from "../connectors.utils";

/** What the shortcuts of RecompLauncher itself use: it counts the hours and backs up the saves. */
const PLAY = "--play";

const idIn = ({ launcher, launcherArgs }: IGameItem) => {
  if (!isRecompLauncher(launcher)) return undefined;
  const args = splitArgs(launcherArgs);
  const at = args.indexOf(PLAY);
  return at < 0 ? undefined : args[at + 1];
};

/** A game opened by a launcher already says which one it is: the one of Steam, or another port, is another game. */
export const itemKeys = (item: IItem) => {
  if (item.domain !== "games" || item.gameType !== "Native") return [];
  const isElsewhere = /^steam:/i.test(item.launcher);
  const isHere = isRecompLauncher(item.launcher);
  return keysOf(idIn(item), isElsewhere || isHere ? "" : item.title);
};

/** The command is made here, from the place of the launcher and an id already checked, and needs no confirmation. It never joins arguments that were already there. */
const withLaunch = (item: IGameItem, title: RemoteTitle): IGameItem =>
  title.program && item.launcher === "" && item.launcherArgs === ""
    ? {
        ...item,
        launcher: title.program,
        launcherArgs: `${PLAY} ${title.externalId}`,
        launcherTrusted: item.launcherTrusted || !hasLaunchData(item),
      }
    : item;

/** The launcher may have moved, and an imported item may point to a program that only has its name: the place is always the one Windows knows. It gives no trust. */
const atItsPlace = (item: IGameItem, title: RemoteTitle): IGameItem =>
  title.program && idIn(item) === title.externalId
    ? { ...item, launcher: title.program }
    : item;

export const changeItem = (
  item: IItem,
  { title, details, before }: ChangeOptions,
): IItem => {
  if (item.domain !== "games") return item;
  const now = readState(title.seen);
  const known = withTime(
    atItsPlace(
      before === null ? withLaunch(fillGame(item, details), title) : item,
      title,
    ),
    now,
  );
  const isMoved =
    before === null || readState(before).isInstalled !== now.isInstalled;
  // A game the person opens another way is not in the hands of RecompLauncher.
  return isMoved && idIn(known) === title.externalId
    ? place(known, now.isInstalled)
    : known;
};

export const createItem = (
  title: RemoteTitle,
  details: TitleDetails | null,
): IItem => {
  const blank = createBlankItem("games") as IGameItem;
  const item = withLaunch(
    { ...blank, title: details?.title || title.name },
    title,
  );
  const now = readState(title.seen);
  const filled = details ? fillGame(item, details) : item;
  return place(withTime(filled, now), now.isInstalled);
};
