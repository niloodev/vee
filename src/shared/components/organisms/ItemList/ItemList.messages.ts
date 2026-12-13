import { cardMessages } from "@/shared/components/card.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...cardMessages,
  caption: message("Titles", "Títulos"),
  title: message("Title", "Título"),
  status: message("Status", "Estado"),
  detail: message("Progress or details", "Progresso ou detalhes"),
  count: (total: number) => message(`${total} titles`, `${total} títulos`),
};
