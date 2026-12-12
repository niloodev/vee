import type { LibraryTypeOption } from "@/modules/library/library.types";
import type { ModuleNavSection } from "@/shared/types";

export const MEDIA_TYPE_OPTIONS: LibraryTypeOption[] = [
  { value: "Series", icon: "tv", color: "var(--vee-media)" },
  { value: "Film", icon: "film", color: "var(--vee-cyan)" },
  { value: "Podcast", icon: "mic", color: "var(--vee-magenta)" },
  { value: "Video series", icon: "layers", color: "var(--vee-amber)" },
];

export const mediaNav: ModuleNavSection[] = [
  {
    items: [
      { id: "library", label: "Library", icon: "grid" },
      { id: "watching", label: "Watching", icon: "play" },
      { id: "backlog", label: "Backlog", icon: "bookmark" },
      { id: "completed", label: "Completed", icon: "check" },
      { id: "dropped", label: "Dropped", icon: "x" },
      { id: "archived", label: "Archived", icon: "archive" },
    ],
  },
  {
    label: "Types",
    items: [
      {
        id: "series",
        label: "Series",
        icon: "tv",
        accentColor: "var(--vee-media)",
      },
      {
        id: "film",
        label: "Film",
        icon: "film",
        accentColor: "var(--vee-cyan)",
      },
      {
        id: "podcast",
        label: "Podcast",
        icon: "mic",
        accentColor: "var(--vee-magenta)",
      },
      {
        id: "video-series",
        label: "Video series",
        icon: "layers",
        accentColor: "var(--vee-amber)",
      },
    ],
  },
];
