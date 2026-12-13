import type { IItem, IMediaItem } from "@/core/models/items";
import { MAX_FEATURED } from "@/modules/library/library.constants";
import type { LibraryDashboard } from "@/modules/library/library.types";
import {
  averageRating,
  formatNumber,
  initialsOf,
  isMedia,
} from "@/modules/library/library.utils";
import { UNIT_LABELS } from "@/modules/library/library.messages";
import { progressLabel } from "@/modules/library/rules";
import { MEDIA_TYPE_OPTIONS } from "@/modules/media/media.constants";
import { messages } from "@/modules/media/media.messages";
import { untranslated } from "@/shared/i18n";
import type { Translate } from "@/shared/i18n";
import type {
  CardModel,
  CardProgress,
  FeaturedModel,
  StatDef,
  TypeChip,
} from "@/shared/types";

const chipOf = (item: IMediaItem, t: Translate): TypeChip => {
  const { label, icon, color } =
    MEDIA_TYPE_OPTIONS.find((option) => option.value === item.type) ??
    MEDIA_TYPE_OPTIONS[0];
  return { label: t(label), icon, color };
};

const progressOf = (
  item: IMediaItem,
  t: Translate,
): CardProgress | undefined =>
  item.total > 0
    ? {
        value: item.value,
        total: item.total,
        unit: t(UNIT_LABELS[item.unit]),
        pct: Math.min(100, Math.round((item.value / item.total) * 100)),
        text: `${item.value}/${item.total} ${t(UNIT_LABELS[item.unit])}`,
      }
    : undefined;

const hoursOf = (minutes: number | null) =>
  minutes === null
    ? untranslated("-")
    : formatNumber(Math.round(minutes / 6) / 10);

const computeStats = (
  media: IMediaItem[],
  monthMinutes: number | null,
  t: Translate,
): StatDef[] => [
  {
    icon: "play",
    label: t(messages.nowWatching),
    value: media.filter((item) => item.status === "watching").length,
    accent: "var(--vee-media)",
  },
  {
    icon: "clock",
    label: t(messages.hours),
    value: t(hoursOf(monthMinutes)),
    unit: "h",
    accent: "var(--vee-cyan)",
  },
  {
    icon: "check",
    label: t(messages.completed),
    value: media.filter((item) => item.status === "completed").length,
    accent: "var(--vee-magenta)",
  },
  {
    icon: "star",
    label: t(messages.avgRating),
    value: t(averageRating(media)),
    unit: "/5",
    accent: "var(--vee-amber)",
  },
];

export const toMediaCard = (item: IMediaItem, t: Translate): CardModel => {
  return {
    id: item.id ?? 0,
    kind: "media",
    title: item.title,
    cover: item.cover || undefined,
    initials: initialsOf(item.title),
    status: item.status,
    typeChip: chipOf(item, t),
    year: item.year,
    rating: item.rating,
    subtitle: t(progressLabel(item)),
    progress: progressOf(item, t),
  };
};

const toFeatured = (item: IMediaItem, t: Translate): FeaturedModel => ({
  id: item.id ?? 0,
  title: item.title,
  cover: item.cover || undefined,
  initials: initialsOf(item.title),
  accent: chipOf(item, t).color,
  eyebrowIcon: chipOf(item, t).icon,
  eyebrowLabel: chipOf(item, t).label,
  caption: t(progressLabel(item)),
  progress: progressOf(item, t),
  actionLabel: t(messages.open),
  actionIcon: "chevronRight",
});

export const buildMediaDashboard = (
  items: IItem[],
  t: Translate,
  monthMinutes: number | null,
): LibraryDashboard => {
  const media = items.filter(isMedia);
  const watching = media
    .filter((item) => item.status === "watching")
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .slice(0, MAX_FEATURED);

  return {
    stats: computeStats(media, monthMinutes, t),
    featured: watching.length
      ? {
          title: t(messages.continue),
          icon: "zap",
          items: watching.map((item) => toFeatured(item, t)),
        }
      : undefined,
  };
};
