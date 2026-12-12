import type { IItem, IMediaItem } from "@/core/models/items";
import { MAX_FEATURED } from "@/modules/library/library.constants";
import type { LibraryDashboard } from "@/modules/library/library.types";
import {
  averageRating,
  initialsOf,
  isMedia,
} from "@/modules/library/library.utils";
import { progressLabel } from "@/modules/library/rules";
import { MEDIA_TYPE_OPTIONS } from "@/modules/media/media.constants";
import type {
  CardModel,
  CardProgress,
  FeaturedModel,
  StatDef,
  TypeChip,
} from "@/shared/types";

const chipOf = (item: IMediaItem): TypeChip =>
  MEDIA_TYPE_OPTIONS.find((option) => option.value === item.type) ??
  MEDIA_TYPE_OPTIONS[0];

const progressOf = (item: IMediaItem): CardProgress | undefined =>
  item.total > 0
    ? {
        value: item.value,
        total: item.total,
        unit: item.unit,
        pct: Math.min(100, Math.round((item.value / item.total) * 100)),
      }
    : undefined;

const hoursOf = (minutes: number | null) =>
  minutes === null ? "-" : Math.round(minutes / 6) / 10;

const computeStats = (
  media: IMediaItem[],
  monthMinutes: number | null,
): StatDef[] => [
  {
    icon: "play",
    label: "Now watching",
    value: media.filter((item) => item.status === "watching").length,
    accent: "var(--vee-media)",
  },
  {
    icon: "clock",
    label: "Hours this month",
    value: hoursOf(monthMinutes),
    unit: "h",
    accent: "var(--vee-cyan)",
  },
  {
    icon: "check",
    label: "Completed",
    value: media.filter((item) => item.status === "completed").length,
    accent: "var(--vee-magenta)",
  },
  {
    icon: "star",
    label: "Avg rating",
    value: averageRating(media),
    unit: "/5",
    accent: "var(--vee-amber)",
  },
];

export const toMediaCard = (item: IMediaItem): CardModel => {
  return {
    id: item.id ?? 0,
    kind: "media",
    title: item.title,
    cover: item.cover || undefined,
    initials: initialsOf(item.title),
    status: item.status,
    typeChip: chipOf(item),
    year: item.year,
    rating: item.rating,
    subtitle: progressLabel(item),
    progress: progressOf(item),
  };
};

const toFeatured = (item: IMediaItem): FeaturedModel => ({
  id: item.id ?? 0,
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  accent: chipOf(item).color,
  eyebrowIcon: chipOf(item).icon,
  eyebrowLabel: item.type,
  caption: progressLabel(item),
  progress: progressOf(item),
  actionLabel: "Open",
  actionIcon: "chevronRight",
});

export const buildMediaDashboard = (
  items: IItem[],
  monthMinutes: number | null,
): LibraryDashboard => {
  const media = items.filter(isMedia);
  const watching = media
    .filter((item) => item.status === "watching")
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .slice(0, MAX_FEATURED);

  return {
    stats: computeStats(media, monthMinutes),
    featured: watching.length
      ? {
          title: "Continue watching",
          icon: "zap",
          items: watching.map(toFeatured),
        }
      : undefined,
  };
};
