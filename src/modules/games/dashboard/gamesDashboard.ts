import type { IGameItem, IItem } from "@/core/models/items";
import { GAME_TYPE_OPTIONS } from "@/modules/games/games.constants";
import { messages } from "@/modules/games/games.messages";
import { MAX_FEATURED } from "@/modules/library/library.constants";
import type { LibraryDashboard } from "@/modules/library/library.types";
import {
  averageRating,
  formatLastPlayed,
  initialsOf,
  isGame,
} from "@/modules/library/library.utils";
import { TYPE_LABELS } from "@/modules/library/library.messages";
import { canLaunch } from "@/modules/library/rules";
import type { Translate } from "@/shared/i18n";
import type {
  CardModel,
  FeaturedModel,
  StatDef,
  TypeChip,
} from "@/shared/types";

const chipOf = (item: IGameItem, t: Translate): TypeChip => {
  const { label, icon, color } =
    GAME_TYPE_OPTIONS.find((option) => option.value === item.gameType) ??
    GAME_TYPE_OPTIONS[0];
  return { label: t(label), icon, color };
};

const playedAt = (item: IGameItem) => Date.parse(item.lastPlayed) || 0;

const subtitleOf = (item: IGameItem, t: Translate) =>
  [t(TYPE_LABELS[item.gameType]), item.platform, item.year]
    .filter((part) => part !== "" && part != null)
    .join(" · ");

const metaOf = (item: IGameItem) =>
  item.genres.slice(0, 2).join(" · ") || item.platform || undefined;

const computeStats = (games: IGameItem[], t: Translate): StatDef[] => [
  {
    icon: "hardDrive",
    label: t(messages.installed),
    value: games.filter((item) => item.status === "installed").length,
    accent: "var(--vee-games)",
  },
  {
    icon: "layers",
    label: t(messages.genres),
    value: new Set(games.flatMap((item) => item.genres)).size,
    accent: "var(--vee-cyan)",
  },
  {
    icon: "archive",
    label: t(messages.archived),
    value: games.filter((item) => item.status === "archived").length,
    accent: "var(--vee-magenta)",
  },
  {
    icon: "star",
    label: t(messages.avgRating),
    value: t(averageRating(games)),
    unit: "/5",
    accent: "var(--vee-amber)",
  },
];

export const toGameCard = (item: IGameItem, t: Translate): CardModel => ({
  id: item.id ?? 0,
  kind: "games",
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  status: item.status,
  typeChip: chipOf(item, t),
  year: item.year,
  rating: item.rating,
  subtitle: subtitleOf(item, t),
  meta: metaOf(item),
  iconChip: { src: item.icon || undefined, initials: initialsOf(item.title) },
  ready: canLaunch(item),
  color: item.color || undefined,
});

const toFeatured = (item: IGameItem, t: Translate): FeaturedModel => ({
  id: item.id ?? 0,
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  accent: chipOf(item, t).color,
  color: item.color || undefined,
  eyebrowLabel: chipOf(item, t).label,
  caption: item.platform || undefined,
  iconChip: { src: item.icon || undefined, initials: initialsOf(item.title) },
  meta: {
    genres: item.genres.slice(0, 2).join(" · ") || item.platform || undefined,
    lastPlayed: item.lastPlayed
      ? t(formatLastPlayed(item.lastPlayed))
      : undefined,
  },
  actionLabel: t(canLaunch(item) ? messages.launch : messages.open),
  actionIcon: canLaunch(item) ? "play" : "chevronRight",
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
