import { untranslated } from "@/shared/i18n";

import { messages } from "./BootScreen.messages";
import type { BootLine } from "./BootScreen.types";

export const BOOT_LINES: BootLine[] = [
  { label: untranslated("vee boot --local"), domain: "media" },
  {
    label: messages.mounting,
    dots: " ............ ",
    ok: true,
    domain: "media",
  },
  { label: messages.indexing, dots: " ......... ", ok: true, domain: "media" },
  {
    label: messages.media,
    dots: " .......... ",
    ok: true,
    domain: "media",
  },
  {
    label: messages.games,
    dots: " .......... ",
    ok: true,
    domain: "games",
  },
  {
    label: messages.display,
    dots: " ... ",
    ok: true,
    domain: "games",
  },
  { label: messages.ready, ready: true, domain: "games" },
];

export const BOOT_START_DELAY_MS = 300;
export const BOOT_STEP_MS = 300;
export const BOOT_HOLD_MS = 520;
export const BOOT_EXIT_MS = 650;
export const BOOT_REDUCED_HOLD_MS = 500;
export const BOOT_REDUCED_EXIT_MS = 320;
