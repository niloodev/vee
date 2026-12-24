import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  backTo: (place: Message) =>
    message(`Back to ${place.en}`, `Voltar para ${place["pt-BR"]}`),
};
