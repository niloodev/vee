import { gameItemSchema, mediaItemSchema } from "./items.schemas";
import { IItem, ItemRow } from "./items.types";

export const ITEM_COLUMNS = [
  "uid",
  "domain",
  "title",
  "rating",
  "year",
  "genres",
  "notes",
  "cover",
  "banner",
  "type",
  "status",
  "value",
  "total",
  "unit",
  "epMinute",
  "epDuration",
  "subtitle",
  "synopsis",
  "platform",
  "developer",
  "publisher",
  "playtime",
  "lastPlayed",
  "installSize",
  "installDir",
  "launcher",
  "launcherArgs",
  "launcherTrusted",
  "icon",
  "color",
  "description",
  "prevStatus",
  "createdAt",
  "updatedAt",
] as const;

const parseGenres = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((genre) => typeof genre === "string")
      : [];
  } catch {
    return [];
  }
};

/** A value out of its list would have no label to show, as in a library changed by another program. */
const mediaLists = {
  type: mediaItemSchema.shape.type.catch("Series"),
  status: mediaItemSchema.shape.status.catch("backlog"),
  unit: mediaItemSchema.shape.unit.catch("eps"),
  prevStatus: mediaItemSchema.shape.prevStatus.catch(undefined),
};

const gameLists = {
  status: gameItemSchema.shape.status.catch("installed"),
  prevStatus: gameItemSchema.shape.prevStatus.catch(undefined),
};

const rating = mediaItemSchema.shape.rating.catch(0);

export const toItem = (row: ItemRow): IItem => {
  const base = {
    id: row.id,
    uid: row.uid,
    title: row.title,
    rating: rating.parse(row.rating),
    year: row.year ?? undefined,
    genres: parseGenres(row.genres),
    notes: row.notes,
    cover: row.cover,
    banner: row.banner ?? "",
    createdAt: row.createdAt ?? undefined,
    updatedAt: row.updatedAt ?? undefined,
  };

  if (row.domain === "games") {
    return {
      ...base,
      domain: "games",
      status: gameLists.status.parse(row.status),
      platform: row.platform ?? "",
      developer: row.developer ?? "",
      publisher: row.publisher ?? "",
      playtime: row.playtime ?? 0,
      lastPlayed: row.lastPlayed ?? "",
      installSize: row.installSize ?? 0,
      installDir: row.installDir ?? "",
      launcher: row.launcher ?? "",
      launcherArgs: row.launcherArgs ?? "",
      launcherTrusted: row.launcherTrusted === 1,
      icon: row.icon ?? "",
      color: row.color ?? "",
      description: row.description ?? "",
      prevStatus: gameLists.prevStatus.parse(row.prevStatus),
    };
  }

  return {
    ...base,
    domain: "media",
    type: mediaLists.type.parse(row.type),
    status: mediaLists.status.parse(row.status),
    value: row.value ?? 0,
    total: row.total ?? 0,
    unit: mediaLists.unit.parse(row.unit),
    epMinute: row.epMinute ?? 0,
    epDuration: row.epDuration ?? 0,
    subtitle: row.subtitle ?? "",
    synopsis: row.synopsis ?? "",
    prevStatus: mediaLists.prevStatus.parse(row.prevStatus),
  };
};

export const toRowValues = (item: IItem): unknown[] => {
  const media = item.domain === "media" ? item : null;
  const game = item.domain === "games" ? item : null;

  return [
    item.uid ?? null,
    item.domain,
    item.title,
    item.rating,
    item.year ?? null,
    JSON.stringify(item.genres),
    item.notes,
    item.cover,
    item.banner,
    media?.type ?? null,
    item.status,
    media?.value ?? null,
    media?.total ?? null,
    media?.unit ?? null,
    media?.epMinute ?? null,
    media?.epDuration ?? null,
    media?.subtitle ?? null,
    media?.synopsis ?? null,
    game?.platform ?? null,
    game?.developer ?? null,
    game?.publisher ?? null,
    game?.playtime ?? null,
    game?.lastPlayed ?? null,
    game?.installSize ?? null,
    game?.installDir ?? null,
    game?.launcher ?? null,
    game?.launcherArgs ?? null,
    game ? Number(game.launcherTrusted) : null,
    game?.icon ?? null,
    game?.color ?? null,
    game?.description ?? null,
    item.prevStatus ?? null,
    item.createdAt ?? null,
    item.updatedAt ?? null,
  ];
};
