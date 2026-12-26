import { message } from "@/shared/i18n";

export const stremioErrors = {
  expired: message(
    "Vee lost access to Stremio. Connect again",
    "O Vee perdeu o acesso ao Stremio. Conecte de novo",
  ),
  offline: message(
    "Could not reach Stremio. Check your connection and try again",
    "O Stremio não respondeu. Confira a conexão e tente de novo",
  ),
  missing: message(
    "Stremio did not give what Vee asked for. Try again",
    "O Stremio não entregou o que o Vee pediu. Tente de novo",
  ),
  notOpened: message(
    "Could not open Stremio",
    "Não foi possível abrir o Stremio",
  ),
};
