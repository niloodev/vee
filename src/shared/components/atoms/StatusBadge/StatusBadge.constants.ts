import type { Tone } from "@niloodev/frog-ui";

import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import type { BadgeStatus } from "./StatusBadge.types";

export const STATUS_LABELS: Record<BadgeStatus, Message> = {
  watching: message("Watching", "Assistindo"),
  backlog: message("Backlog", "Na fila"),
  completed: message("Completed", "Concluído"),
  dropped: message("Dropped", "Abandonado"),
  installed: message("Installed", "Instalado"),
  uninstalled: message("Not installed", "Não instalado"),
  archived: message("Archived", "Arquivado"),
};

export const STATUS_TONES: Record<BadgeStatus, Tone> = {
  watching: "accent",
  backlog: "warning",
  completed: "info",
  dropped: "danger",
  installed: "accent",
  uninstalled: "neutral",
  archived: "neutral",
};
