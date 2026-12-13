import { TYPE_LABELS } from "@/modules/library/library.messages";
import type { LibraryTypeOption } from "@/modules/library/library.types";
import type { ModuleNavSection } from "@/shared/types";

import { messages } from "./media.messages";

export const MEDIA_TYPE_OPTIONS: LibraryTypeOption[] = [
  {
    value: "Series",
    label: TYPE_LABELS.Series,
    icon: "tv",
    color: "var(--vee-media)",
    tone: "accent",
  },
  {
    value: "Film",
    label: TYPE_LABELS.Film,
    icon: "film",
    color: "var(--vee-cyan)",
    tone: "info",
  },
  {
    value: "Podcast",
    label: TYPE_LABELS.Podcast,
    icon: "mic",
    color: "var(--vee-magenta)",
    tone: "highlight",
  },
  {
    value: "Video series",
    label: TYPE_LABELS["Video series"],
    icon: "layers",
    color: "var(--vee-amber)",
    tone: "warning",
  },
];

export const mediaNav: ModuleNavSection[] = [
  {
    items: [
      { id: "library", label: messages.library, icon: "grid" },
      { id: "watching", label: messages.watching, icon: "play" },
      { id: "backlog", label: messages.backlog, icon: "bookmark" },
      { id: "completed", label: messages.completed, icon: "check" },
      { id: "dropped", label: messages.dropped, icon: "x" },
      { id: "archived", label: messages.archived, icon: "archive" },
    ],
  },
  {
    label: messages.types,
    items: [
      {
        id: "series",
        label: messages.series,
        icon: "tv",
        tone: "accent",
      },
      {
        id: "film",
        label: messages.film,
        icon: "film",
        tone: "info",
      },
      {
        id: "podcast",
        label: messages.podcast,
        icon: "mic",
        tone: "highlight",
      },
      {
        id: "video-series",
        label: messages.videoSeries,
        icon: "layers",
        tone: "warning",
      },
    ],
  },
];
