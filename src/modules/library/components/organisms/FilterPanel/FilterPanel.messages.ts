import { message } from "@/shared/i18n";

export const messages = {
  genre: message("Genre", "Gênero"),
  noGenres: message("No genres tagged yet.", "Nenhum gênero marcado ainda."),
  type: message("Type", "Tipo"),
  all: message("All", "Todos"),
  rating: message("Minimum rating", "Nota mínima"),
  anyRating: message("Any rating", "Qualquer nota"),
  year: message("Year", "Ano"),
  yearFrom: message("Year from", "Do ano"),
  from: message("from", "de"),
  yearTo: message("Year to", "Até o ano"),
  to: message("to", "até"),
  clear: (count: number) =>
    message(
      `Clear ${count} ${count === 1 ? "filter" : "filters"}`,
      `Limpar ${count} ${count === 1 ? "filtro" : "filtros"}`,
    ),
};
