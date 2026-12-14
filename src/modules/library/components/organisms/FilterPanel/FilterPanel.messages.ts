import { message } from "@/shared/i18n";

export const messages = {
  genre: message("Genre", "Gênero"),
  noGenres: message("No genres tagged yet.", "Nenhum gênero marcado ainda."),
  noMatch: message("No genre with that name", "Nenhum gênero com esse nome"),
  type: message("Type", "Tipo"),
  all: message("All", "Todos"),
  rating: message("Minimum rating", "Nota mínima"),
  anyRating: message("Any rating", "Qualquer nota"),
  yearFrom: message("Year from", "Do ano"),
  yearTo: message("Year to", "Até o ano"),
  clear: (count: number) =>
    message(
      `Clear ${count} ${count === 1 ? "filter" : "filters"}`,
      `Limpar ${count} ${count === 1 ? "filtro" : "filtros"}`,
    ),
};
