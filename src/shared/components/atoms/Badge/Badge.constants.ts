import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import type { BadgeStatus } from "./Badge.types";

export const STATUS_LABELS: Record<BadgeStatus, Message> = {
  watching: message("Watching", "Assistindo"),
  backlog: message("Backlog", "Na fila"),
  completed: message("Completed", "Concluído"),
  dropped: message("Dropped", "Abandonado"),
  installed: message("Installed", "Instalado"),
  archived: message("Archived", "Arquivado"),
};

export const BADGE_STATUSES: Record<
  BadgeStatus,
  { color: string; border: string }
> = {
  watching: {
    color: "var(--vee-accent)",
    border: "var(--vee-accent-dim)",
  },
  backlog: {
    color: "var(--vee-amber)",
    border: "color-mix(in srgb, var(--vee-amber) 50%, transparent)",
  },
  completed: {
    color: "var(--vee-cyan)",
    border: "color-mix(in srgb, var(--vee-cyan) 50%, transparent)",
  },
  dropped: {
    color: "var(--vee-red)",
    border: "color-mix(in srgb, var(--vee-red) 50%, transparent)",
  },
  installed: {
    color: "var(--vee-accent)",
    border: "var(--vee-accent-dim)",
  },
  archived: {
    color: "var(--vee-fg-muted)",
    border: "var(--vee-line-strong)",
  },
};
