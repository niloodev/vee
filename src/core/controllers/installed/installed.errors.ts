import { message } from "@/shared/i18n";

export const installedErrors = {
  gamesNotListed: message(
    "Could not list the games on this computer",
    "Não foi possível listar os jogos deste computador",
  ),
  notSupported: message(
    "This shortcut does not open an .exe file on this computer or a Steam game",
    "Este atalho não abre um .exe deste computador nem um jogo da Steam",
  ),
  pickerNotOpened: message(
    "Could not open the file picker",
    "Não foi possível abrir o seletor de arquivos",
  ),
  imagesNotRead: message(
    "Could not read the icon of this program",
    "Não foi possível ler o ícone deste programa",
  ),
};
