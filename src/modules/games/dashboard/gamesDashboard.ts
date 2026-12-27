import type { IGameItem, IItem } from "@/core/models/items";
import { messages } from "@/modules/games/games.messages";
import { MAX_FEATURED } from "@/modules/library/library.constants";
import type { LibraryDashboard } from "@/modules/library/library.types";
import {
  averageRating,
  formatLastPlayed,
  initialsOf,
  isGame,
  platformAndYear,
} from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import type { Translate } from "@/shared/i18n";
import type { CardModel, FeaturedModel, StatDef } from "@/shared/types";

const playedAt = (item: IGameItem) => Date.parse(item.lastPlayed) || 0;

const detailOf = (item: IGameItem) =>
  [item.platform, ...item.genres.slice(0, 2)].filter(Boolean).join(" · ");

const metaOf = (item: IGameItem) =>
  item.genres.slice(0, 2).join(" · ") || undefined;

const computeStats = (games: IGameItem[], t: Translate): StatDef[] => [
  {
    icon: "hardDrive",
    label: t(messages.installed),
    value: games.filter((item) => item.status === "installed").length,
    tone: "accent",
  },
  {
    icon: "layers",
    label: t(messages.genres),
    value: new Set(games.flatMap((item) => item.genres)).size,
    tone: "info",
  },
  {
    icon: "archive",
    label: t(messages.archived),
    value: games.filter((item) => item.status === "archived").length,
    tone: "highlight",
  },
  {
    icon: "star",
    label: t(messages.avgRating),
    value: t(averageRating(games)),
    unit: "/5",
    tone: "warning",
  },
];

export const toGameCard = (item: IGameItem): CardModel => ({
  id: item.id ?? 0,
  kind: "games",
  title: item.title,
  cover: item.cover || undefined,
  status: item.status,
  year: item.year,
  rating: item.rating,
  subtitle: platformAndYear(item) || undefined,
  detail: detailOf(item),
  meta: metaOf(item),
  iconChip: { src: item.icon || undefined, initials: initialsOf(item.title) },
  ready: canLaunch(item),
  color: item.color || undefined,
});

const featuredMetaOf = (item: IGameItem, t: Translate) => {
  const genres = metaOf(item);
  const lastPlayed = item.lastPlayed
    ? t(formatLastPlayed(item.lastPlayed))
    : undefined;
  return genres || lastPlayed ? { genres, lastPlayed } : undefined;
};

const toFeatured = (item: IGameItem, t: Translate): FeaturedModel => ({
  id: item.id ?? 0,
  title: item.title,
  image: item.banner || item.cover || undefined,
  tone: "accent",
  color: item.color || undefined,
  caption: item.platform || undefined,
  iconChip: { src: item.icon || undefined, initials: initialsOf(item.title) },
  meta: featuredMetaOf(item, t),
  actionLabel: canLaunch(item) ? t(messages.launch) : undefined,
});

export const buildGamesDashboard = (
  items: IItem[],
  t: Translate,
): LibraryDashboard => {
  const games = items.filter(isGame);
  const installed = games
    .filter((item) => item.status === "installed")
    .sort((a, b) => playedAt(b) - playedAt(a))
    .slice(0, MAX_FEATURED);

  return {
    stats: computeStats(games, t),
    featured: installed.length
      ? {
          title: t(messages.jumpBack),
          icon: "zap",
          items: installed.map((item) => toFeatured(item, t)),
        }
      : undefined,
  };
};
