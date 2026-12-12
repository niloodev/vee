import type { IGameItem, IItem } from "@/core/models/items";
import { GAME_TYPE_OPTIONS } from "@/modules/games/games.constants";
import type { LibraryDashboard } from "@/modules/library/library.types";
import {
  averageRating,
  initialsOf,
  isGame,
} from "@/modules/library/library.utils";
import type {
  CardModel,
  FeaturedModel,
  StatDef,
  TypeChip,
} from "@/shared/types";

const chipOf = (item: IGameItem): TypeChip =>
  GAME_TYPE_OPTIONS.find((option) => option.value === item.gameType) ??
  GAME_TYPE_OPTIONS[0];

const subtitleOf = (item: IGameItem) =>
  [item.gameType, item.platform, item.year]
    .filter((part) => part !== "" && part != null)
    .join(" · ");

const metaOf = (item: IGameItem) =>
  item.genres.slice(0, 2).join(" · ") || item.platform || undefined;

const computeStats = (games: IGameItem[]): StatDef[] => [
  {
    icon: "hardDrive",
    label: "Installed",
    value: games.filter((item) => item.status === "installed").length,
    accent: "var(--vee-games)",
  },
  {
    icon: "layers",
    label: "Genres",
    value: new Set(games.flatMap((item) => item.genres)).size,
    accent: "var(--vee-cyan)",
  },
  {
    icon: "archive",
    label: "Archived",
    value: games.filter((item) => item.status === "archived").length,
    accent: "var(--vee-magenta)",
  },
  {
    icon: "star",
    label: "Avg rating",
    value: averageRating(games),
    unit: "/5",
    accent: "var(--vee-amber)",
  },
];

export const toGameCard = (item: IGameItem): CardModel => ({
  id: item.id ?? 0,
  kind: "games",
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  status: item.status,
  typeChip: chipOf(item),
  year: item.year,
  rating: item.rating,
  subtitle: subtitleOf(item),
  meta: metaOf(item),
  iconChip: { initials: initialsOf(item.title) },
  ready: item.status === "installed" && Boolean(item.launcher),
});

const toFeatured = (item: IGameItem): FeaturedModel => ({
  id: item.id ?? 0,
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  accent: chipOf(item).color,
  eyebrowLabel: item.gameType,
  caption: item.platform || undefined,
  iconChip: { initials: initialsOf(item.title) },
  meta: {
    genres: item.genres.slice(0, 2).join(" · ") || item.platform || undefined,
    lastPlayed: item.lastPlayed || undefined,
  },
  actionLabel: "Launch",
  actionIcon: "play",
});

export const buildGamesDashboard = (items: IItem[]): LibraryDashboard => {
  const games = items.filter(isGame);
  const installed = games.filter((item) => item.status === "installed");

  return {
    stats: computeStats(games),
    featured: installed.length
      ? {
          title: "Ready to play",
          icon: "zap",
          items: installed.map(toFeatured),
        }
      : undefined,
  };
};
