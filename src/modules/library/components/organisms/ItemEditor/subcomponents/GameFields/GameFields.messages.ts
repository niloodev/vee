import { fieldMessages } from "@/modules/library/library.messages";
import { message, untranslated } from "@/shared/i18n";

export const messages = {
  ...fieldMessages,
  type: message("Type", "Tipo"),
  status: message("Status", "Estado"),
  archived: message(
    "Set the status to Installed to choose how the game is launched.",
    "Mude o estado para Instalado para definir como abrir.",
  ),
  emulator: message("Emulator", "Emulador"),
  emulatorHint: message(
    "Empty uses the default one in Settings",
    "Vazio usa o padrão das Configurações",
  ),
  rom: untranslated("ROM"),
  launcher: untranslated("Launcher"),
  launcherExample: message(
    "D:\\Games\\game.exe or steam://run/400",
    "D:\\Jogos\\jogo.exe ou steam://run/400",
  ),
  args: message("Arguments", "Argumentos"),
  argsHint: message(
    "{rom} is replaced by the ROM path. Empty uses the default in Settings",
    "{rom} vira o caminho da ROM. Vazio usa o padrão das Configurações",
  ),
  optional: message("Optional", "Opcional"),
};
