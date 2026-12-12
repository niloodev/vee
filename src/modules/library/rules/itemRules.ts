import type { IItem, IMediaItem } from "@/core/models/items";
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
        description: "",
      };

/** Applies the domain rules that depend on more than one field, before saving. */
export const normalizeItem = (item: IItem): IItem => {
  if (item.domain === "games")
    return item.status === "archived" ? { ...item, launcher: "" } : item;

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
