import { itemMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...itemMessages,
  backOne: message("Back one", "Voltar um"),
  progress: message("Progress", "Progresso"),
  restoreFirst: message(
    "Restore this title to track its progress.",
    "Restaure este título para acompanhar o progresso.",
  ),
  allFinished: message("All finished", "Tudo concluído"),
  moveByMinutes: message("Move by minutes", "Mover por minutos"),
};
