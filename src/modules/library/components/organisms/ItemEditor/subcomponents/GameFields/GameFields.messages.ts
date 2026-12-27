import { fieldMessages } from "@/modules/library/library.messages";
import { message, untranslated } from "@/shared/i18n";

export const messages = {
  ...fieldMessages,
  status: message("Status", "Estado"),
  archived: message(
    "Set the status to Installed to choose how the game is launched.",
    "Mude o estado para Instalado para definir como abrir.",
  ),
  launcher: untranslated("Launcher"),
  launcherExample: message(
    "D:\\Games\\game.exe or steam://run/400",
    "D:\\Jogos\\jogo.exe ou steam://run/400",
  ),
  argsExample: message('"D:\\Games\\game.sfc"', '"D:\\Jogos\\jogo.sfc"'),
  args: message("Arguments", "Argumentos"),
  argsHint: message(
    "Optional. For an emulator, set it as the launcher and put the ROM path here, in quotes",
    "Opcional. Para usar um emulador, escolha-o no launcher e ponha aqui a ROM, entre aspas",
  ),
};
