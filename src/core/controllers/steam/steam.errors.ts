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
  keyRefused: message(
    "Steam refused this key. Copy it again, all of it, and paste it here",
    "A Steam recusou esta chave. Copie de novo, inteira, e cole aqui",
  ),
  keyOfOther: message(
    "The key works, but does not show the games of this account. Create it with the account that is connected here",
    "A chave funciona, mas não mostra os jogos desta conta. Crie com a mesma conta que está conectada aqui",
  ),
  browserNotOpened: message(
    "Could not open the browser",
    "Não foi possível abrir o navegador",
  ),
  notOpened: message("Could not open Steam", "Não foi possível abrir a Steam"),
};
