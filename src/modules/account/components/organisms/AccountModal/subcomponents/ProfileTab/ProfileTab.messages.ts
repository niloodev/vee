import { profileMessages } from "@/modules/account/account.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...profileMessages,
  identity: message("Identity", "Identidade"),
  window: message("Window", "Janela"),
  staysOpen: message(
    "Stay open when I close the window",
    "Continuar aberto ao fechar a janela",
  ),
  staysOpenHint: message(
    "Vee rests next to the clock, so shortcuts open games faster and the updates and backups go on. To quit, right-click its icon.",
    "O Vee descansa perto do relógio: os atalhos abrem os jogos mais rápido, e as atualizações e os backups continuam. Para sair, clique com o botão direito no ícone.",
  ),
};
