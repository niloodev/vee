import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import { message, perLocale, untranslated } from "@/shared/i18n";
import type { Message, Translate } from "@/shared/i18n";

import { messages } from "./library.messages";
import type { LibraryNoun, LibraryTab } from "./library.types";

export const isMedia = (item: IItem): item is IMediaItem =>
  item.domain === "media";

export const isGame = (item: IItem): item is IGameItem =>
  item.domain === "games";

/** Only titles have types: every game is just a game. */
export const typeOf = (item: IItem) =>
  item.domain === "media" ? item.type : undefined;

/** What a search looks at. */
export const searchTextsOf = (item: IItem) => [
  item.title,
  ...item.genres,
  ...(item.domain === "games" ? [item.platform] : []),
];

export const platformAndYear = (game: IGameItem) =>
  [game.platform, game.year].filter(Boolean).join(" · ");

export const typeTab = (type: string, heading: Message): LibraryTab => ({
  heading,
  subtitle: messages.archivedElsewhere,
  matches: (item) => typeOf(item) === type && item.status !== "archived",
});

export const initialsOf = (title: string) =>
  title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

/** Writes a number with at most one decimal place, or exactly the minimum asked for. */
export const formatNumber = (value: number, minimumFractionDigits = 0) =>
  perLocale((locale) =>
    value.toLocaleString(locale, {
      minimumFractionDigits,
      maximumFractionDigits: 1,
      useGrouping: false,
    }),
  );

export const averageRating = (items: IItem[]) => {
  const rated = items.filter((item) => item.rating > 0);
  if (rated.length === 0) return untranslated("-");
  const sum = rated.reduce((total, item) => total + item.rating, 0);
  return formatNumber(sum / rated.length, 1);
};

export const countOf = (count: number, { one, many }: LibraryNoun) =>
  perLocale((locale) => `${count} ${(count === 1 ? one : many)[locale]}`);

export const toOptions = <T extends string>(
  values: readonly T[],
  labels: Record<T, Message>,
  t: Translate,
) => values.map((value) => ({ value, label: t(labels[value]) }));

const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const formatLastPlayed = (lastPlayed: string, now = new Date()) => {
  const date = new Date(lastPlayed);
  if (Number.isNaN(date.getTime())) return untranslated(lastPlayed);

  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY);
  if (days <= 0) return messages.today;
  if (days === 1) return messages.yesterday;
  if (days < 30) return messages.daysAgo(days);
  return perLocale((locale) =>
    date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  );
};

export const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
};

export const ITEM_NOUN: LibraryNoun = {
  one: untranslated("item"),
  many: message("items", "itens"),
};
