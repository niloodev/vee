import { message, untranslated } from "@/shared/i18n";

export const messages = {
  dialog: message("Installed games", "Jogos instalados"),
  search: message("Search", "Buscar"),
  loading: message("Looking for games…", "Procurando jogos…"),
  retry: message("Try again", "Tentar de novo"),
  steam: untranslated("Steam"),
  shortcut: message(
    "Start menu and desktop",
    "Menu Iniciar e Área de Trabalho",
  ),
  count: (count: number) =>
    message(
      `${count} ${count === 1 ? "result" : "results"}`,
      `${count} ${count === 1 ? "resultado" : "resultados"}`,
    ),
  none: message("Nothing found", "Nada encontrado"),
  noneHint: message(
    "Use Browse to choose the program or a shortcut.",
    "Use Procurar para escolher o programa ou um atalho.",
  ),
};
