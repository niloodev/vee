import type { LibraryTypeOption } from "@/modules/library/library.types";
import type { ModuleNavSection } from "@/shared/types";

export const GAME_TYPE_OPTIONS: LibraryTypeOption[] = [
  { value: "Native", icon: "monitor", color: "var(--vee-games)" },
  { value: "Emulated", icon: "cpu", color: "var(--vee-amber)" },
];

export const gamesNav: ModuleNavSection[] = [
  {
    items: [
      { id: "library", label: "Library", icon: "grid" },
      { id: "installed", label: "Installed", icon: "hardDrive" },
      { id: "archived", label: "Archived", icon: "archive" },
    ],
  },
  {
    label: "Types",
    items: [
      {
        id: "native",
        label: "Native",
        icon: "monitor",
        accentColor: "var(--vee-games)",
      },
      {
        id: "emulated",
        label: "Emulated",
        icon: "cpu",
        accentColor: "var(--vee-amber)",
      },
    ],
  },
];
