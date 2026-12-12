import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";

import type { LibraryTab } from "./library.types";

export const isMedia = (item: IItem): item is IMediaItem =>
  item.domain === "media";

export const isGame = (item: IItem): item is IGameItem =>
  item.domain === "games";

export const typeOf = (item: IItem) =>
  item.domain === "media" ? item.type : item.gameType;

export const typeTab = (type: string): LibraryTab => ({
  heading: type,
  subtitle: "Every status included",
  matches: (item) => typeOf(item) === type,
});

export const initialsOf = (title: string) =>
  title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

export const averageRating = (items: IItem[]) => {
  const rated = items.filter((item) => item.rating > 0);
  if (rated.length === 0) return "0.0";
  const sum = rated.reduce((total, item) => total + item.rating, 0);
  return (sum / rated.length).toFixed(1);
};

export const countOf = (count: number, noun: { one: string; many: string }) =>
  `${count} ${count === 1 ? noun.one : noun.many}`;

export const toOptions = (values: readonly string[]) =>
  values.map((value) => ({
    value,
    label: value[0].toUpperCase() + value.slice(1),
  }));
