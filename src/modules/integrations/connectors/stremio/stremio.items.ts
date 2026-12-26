import type { IItem, IMediaItem } from "@/core/models/items";
import type { StremioKind } from "@/core/models/stremio";
import type {
  ChangeOptions,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { createBlankItem } from "@/modules/library/rules";

import { plain } from "../connectors.utils";
import { compare } from "./position";

export const TYPE_OF_KIND: Record<StremioKind, IMediaItem["type"]> = {
  movie: "Film",
  series: "Series",
};

export const keyOf = (type: IMediaItem["type"], title: string) => {
  const name = plain(title);
  return name ? [`${type}:${name}`] : [];
};

export const itemKeys = (item: IItem) =>
  item.domain === "media"
    ? [
        ...keyOf(item.type, item.title),
        ...(item.subtitle ? keyOf(item.type, item.subtitle) : []),
      ]
    : [];

/** Puts the person where Stremio says. An archived item stays archived. */
const moveTo = (item: IMediaItem, details: TitleDetails): IMediaItem => {
  const { value, epMinute, isWatched } = details;
  const moved = { ...item, value, epMinute };
  if (item.status === "archived") return moved;
  if (isWatched) return { ...moved, status: "completed" };
  return {
    ...moved,
    status: value > 0 || epMinute > 0 ? "watching" : "backlog",
  };
};

/** Fills what is empty, so nothing the person wrote is lost. */
const fill = (item: IMediaItem, details: TitleDetails): IMediaItem => ({
  ...item,
  year: item.year ?? details.year,
  genres: item.genres.length > 0 ? item.genres : details.genres,
  synopsis: item.synopsis || details.summary,
  cover: item.cover || details.cover,
  banner: item.banner || details.banner,
  epDuration: item.epDuration || details.epDuration,
});

/** A finished series that got more episodes since. */
const hasGrown = (item: IMediaItem, { total }: TitleDetails) =>
  item.type !== "Film" &&
  item.total > 0 &&
  item.value >= item.total &&
  total > item.total;

const isAhead = (item: IMediaItem, details: TitleDetails) =>
  (item.status !== "completed" || hasGrown(item, details)) &&
  compare(details, item) > 0;

const upTo = (limit: number, amount: number) =>
  limit > 0 ? Math.min(limit, amount) : amount;

/**
 * Follows Stremio while the item is where the last sync left it. When the person moved it in Vee,
 * only a step ahead counts. Watching a finished title again changes nothing, but an episode that did not exist reopens it.
 */
const follows = (item: IMediaItem, details: TitleDetails) => {
  const { previous, isAtLeast } = details;
  const isUntouched =
    previous !== undefined &&
    !isAtLeast &&
    upTo(item.total, previous.value) === item.value &&
    upTo(item.epDuration, previous.epMinute) === item.epMinute;
  return item.status !== "completed" && isUntouched
    ? true
    : isAhead(item, details);
};

export const changeItem = (
  item: IItem,
  { details, before }: ChangeOptions,
): IItem => {
  if (item.domain !== "media") return item;
  const isMoved =
    before === null ? isAhead(item, details) : follows(item, details);
  // A finished series only grows when the person goes on with it: until then, nothing is missing.
  const isKept = item.status === "completed" && item.total > 0 && !isMoved;
  const known: IMediaItem = {
    ...item,
    total: isKept ? item.total : Math.max(item.total, details.total),
    epDuration: item.epDuration || details.epDuration,
  };
  const filled = before === null ? fill(known, details) : known;
  return isMoved ? moveTo(filled, details) : filled;
};

export const createItem = (
  title: RemoteTitle,
  type: IMediaItem["type"],
  details: TitleDetails | null,
): IItem => {
  const blank = createBlankItem("media") as IMediaItem;
  const item: IMediaItem = {
    ...blank,
    type,
    title: details?.title || title.name,
    epDuration: 0,
    total: details?.total ?? 0,
  };
  return details ? moveTo(fill(item, details), details) : item;
};
