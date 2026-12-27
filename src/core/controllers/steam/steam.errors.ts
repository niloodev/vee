import { message } from "@/shared/i18n";

export const steamErrors = {
  expired: message(
    "Vee lost access to Steam. Connect again",
    "O Vee perdeu o acesso à Steam. Conecte de novo",
  ),
  offline: message(
    "Could not reach Steam. Check your connection and try again",
    "A Steam não respondeu. Confira a conexão e tente de novo",
  ),
  missing: message(
    "Steam did not give what Vee asked for. Try again",
    "A Steam não entregou o que o Vee pediu. Tente de novo",
  ),
  notOpened: message("Could not open Steam", "Não foi possível abrir a Steam"),
};
