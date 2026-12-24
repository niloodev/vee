import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  archived: message("Moved to Archived", "Foi para Arquivados"),
  nowIn: (status: Message) =>
    message(`Status: ${status.en}`, `Estado: ${status["pt-BR"]}`),
  watched: message("Marked as watched", "Marcado como assistido"),
  undo: message("Undo", "Desfazer"),
};
