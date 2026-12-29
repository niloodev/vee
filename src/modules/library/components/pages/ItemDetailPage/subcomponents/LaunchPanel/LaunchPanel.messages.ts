import { message } from "@/shared/i18n";

export const messages = {
  section: message("Launch", "Jogar"),
  launch: message("Launch game", "Jogar"),
  shortcuts: message("Shortcuts", "Atalhos"),
  archived: message(
    "Restore this game to launch it.",
    "Restaure este jogo para jogar.",
  ),
  uninstalled: message(
    "Not installed on this computer. Install it and change the status to play.",
    "Não está instalado neste computador. Instale e mude o estado para jogar.",
  ),
  followed: message(
    "Not installed on this computer. Once you install it, Vee changes the status on the next update. If it does not, change it below.",
    "Não está instalado neste computador. Depois de instalar, o Vee muda o estado na próxima atualização. Se não mudar, mude abaixo.",
  ),
  noLauncher: message(
    "Set a launcher in Edit to open it from here.",
    "Defina um launcher em Editar para jogar.",
  ),
  lastPlayed: message("Last played:", "Última vez:"),
  played: (time: string) => message(`${time} played`, `${time} de jogo`),
};
