import { message } from "@/shared/i18n";

export const messages = {
  title: message("Default emulator", "Emulador padrão"),
  about: message(
    "Emulated games use this program, unless the game has its own. Native games run their executable directly.",
    "Jogos emulados usam este programa, salvo se tiverem o próprio. Os nativos abrem pelo executável.",
  ),
  emulator: message("Emulator", "Emulador"),
  args: message("Arguments", "Argumentos"),
  argsHint: message(
    "{rom} is replaced by the ROM path. RetroArch needs a core for each console, so set it in each game",
    "{rom} vira o caminho da ROM. O RetroArch pede um core por console: defina em cada jogo",
  ),
};
