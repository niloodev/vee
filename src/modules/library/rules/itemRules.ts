import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import type { DomainId } from "@/shared/types";

const UNIT_OF_TYPE: Record<IMediaItem["type"], IMediaItem["unit"]> = {
  Series: "eps",
  Film: "min",
  Podcast: "eps",
  "Video series": "videos",
};

const COMMON_FIELDS = {
  title: "",
  rating: 0,
  genres: [],
  notes: "",
  cover: "",
  banner: "",
};

export const createBlankItem = (domain: DomainId): IItem =>
  domain === "media"
    ? {
        ...COMMON_FIELDS,
        domain,
        type: "Series",
        status: "backlog",
        value: 0,
        total: 0,
        unit: "eps",
        epMinute: 0,
        epDuration: 45,
        subtitle: "",
        synopsis: "",
      }
    : {
        ...COMMON_FIELDS,
        domain,
        status: "installed",
        gameType: "Native",
        platform: "PC",
        developer: "",
        publisher: "",
        playtime: 0,
        lastPlayed: "",
        installSize: 0,
        installDir: "",
        launcher: "",
        emulator: "",
        launcherArgs: "",
        launcherTrusted: false,
        icon: "",
        color: "",
        description: "",
      };

/** Applies the domain rules that depend on more than one field, before saving. */
export const normalizeItem = (item: IItem): IItem => {
  if (item.domain === "games") return item;

  const isFilm = item.type === "Film";
  return {
    ...item,
    unit: UNIT_OF_TYPE[item.type],
    value: item.total > 0 ? Math.min(item.value, item.total) : item.value,
    epMinute: isFilm
      ? 0
      : item.epDuration > 0
        ? Math.min(item.epMinute, item.epDuration)
        : item.epMinute,
    epDuration: isFilm ? 0 : item.epDuration,
  };
};

export const changeStatus = (item: IItem, status: string): IItem =>
  ({
    ...item,
    status,
    prevStatus:
      status !== "archived"
        ? undefined
        : item.status === "archived"
          ? item.prevStatus
          : item.status,
  }) as IItem;

export const restoreItem = (item: IItem): IItem =>
  changeStatus(
    item,
    item.prevStatus ?? (item.domain === "media" ? "backlog" : "installed"),
  );

export interface ItemChange {
  previous: IItem;
  item: IItem;
}

const REVERTED_FIELDS = ["status", "prevStatus", "value", "epMinute"];

/** Takes a change of status or progress back, unless something else touched the same fields since. */
export const revertChange = <Item extends IItem>(
  current: Item,
  { previous, item }: ItemChange,
): Item => {
  const [now, before, after] = [current, previous, item].map(
    (one) => new Map<string, unknown>(Object.entries(one)),
  );
  const changed = REVERTED_FIELDS.filter(
    (field) => before.get(field) !== after.get(field),
  );
  if (changed.some((field) => now.get(field) !== after.get(field)))
    return current;
  return {
    ...current,
    ...Object.fromEntries(changed.map((field) => [field, before.get(field)])),
  };
};

const LAUNCH_FIELDS = [
  "gameType",
  "launcher",
  "emulator",
  "launcherArgs",
] as const;

export const isSameLaunch = (a: IGameItem, b: IGameItem) =>
  LAUNCH_FIELDS.every((field) => a[field] === b[field]);

export const hasLaunchData = (game: IGameItem) =>
  [game.launcher, game.emulator, game.launcherArgs].some(Boolean);

/** What the person typed is trusted, unless part of the command came from outside and was never confirmed. */
const trustAfterEdit = (before: IItem, after: IItem): IItem => {
  if (before.domain !== "games" || after.domain !== "games") return after;
  const launcherTrusted = isSameLaunch(before, after)
    ? before.launcherTrusted
    : before.launcherTrusted || !hasLaunchData(before);
  return { ...after, launcherTrusted };
};

/** Applies changed fields over an item. A status goes through the same rules everywhere, and a change can take the trust of a launcher away, but never give it. */
export const applyChanges = (item: IItem, changes: Partial<IItem>): IItem => {
  const { status, ...fields } = changes;
  const edited = trustAfterEdit(item, { ...item, ...fields } as IItem);
  const losesTrust =
    "launcherTrusted" in changes && changes.launcherTrusted === false;
  const changed =
    losesTrust && edited.domain === "games"
      ? { ...edited, launcherTrusted: false }
      : edited;
  return status && status !== item.status
    ? changeStatus(changed, status)
    : changed;
};
