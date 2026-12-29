import { MAX_RATING } from "@/core/models/items";
import { frogMessages, message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  archived: message("Moved to Archived", "Foi para Arquivados"),
  nowIn: (status: Message) =>
    message(`Status: ${status.en}`, `Estado: ${status["pt-BR"]}`),
  rated: (rating: number) => {
    const score = frogMessages.score(rating, MAX_RATING);
    return message(`Rating: ${score.en}`, `Nota: ${score["pt-BR"]}`);
  },
  unrated: message("Rating cleared", "Sem nota agora"),
  watched: message("Marked as watched", "Marcado como assistido"),
  undo: message("Undo", "Desfazer"),
};
