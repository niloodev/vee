import { TYPE_LABELS } from "@/modules/library/library.messages";
import type { LibraryTypeOption } from "@/modules/library/library.types";
import type { ModuleNavSection } from "@/shared/types";

import { messages } from "./games.messages";

export const GAME_TYPE_OPTIONS: LibraryTypeOption[] = [
  {
    value: "Native",
    label: TYPE_LABELS.Native,
    icon: "monitor",
    tone: "accent",
  },
  {
    value: "Emulated",
    label: TYPE_LABELS.Emulated,
    icon: "cpu",
    tone: "warning",
  },
];

export const gamesNav: ModuleNavSection[] = [
  {
    items: [
      { id: "library", label: messages.library, icon: "grid" },
      { id: "installed", label: messages.installed, icon: "hardDrive" },
      { id: "uninstalled", label: messages.uninstalled, icon: "download" },
      { id: "archived", label: messages.archived, icon: "archive" },
    ],
  },
  {
    label: messages.types,
    items: [
      {
        id: "native",
        label: messages.native,
        icon: "monitor",
        tone: "accent",
      },
      {
        id: "emulated",
        label: messages.emulated,
        icon: "cpu",
        tone: "warning",
      },
    ],
  },
];
