import { cardMessages } from "@/shared/components/card.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...cardMessages,
  action: (label: string, title: string) =>
    message(`${label} ${title}`, `${label} ${title}`),
  openShort: message("Open", "Abrir"),
};
