import { browseMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...browseMessages,
  dashboard: message("Dashboard", "Painel"),
  filtered: message("Filtered", "Filtrado"),
  noMatches: message("No matches", "Nada encontrado"),
  noMatchesHint: message(
    "Nothing here matches your search and filters.",
    "Mude a busca ou os filtros.",
  ),
  result: message("result", "resultado"),
  results: message("results", "resultados"),
};
