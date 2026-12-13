import { message, perLocale } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  next: (next: number, total: number) =>
    message(`Next: ${next} of ${total}`, `Próximo: ${next} de ${total}`),
  all: (total: number, unit: Message) =>
    perLocale((locale) => `${total} ${unit[locale]}`),
  soFar: (value: number, unit: Message) =>
    message(
      `${value} ${unit.en} so far`,
      `${value} ${unit["pt-BR"]} até agora`,
    ),
  notStarted: message("Not started", "Não começou"),
};
