import { message } from "@/shared/i18n";

export const messages = {
  dialog: message("Search covers", "Buscar capas"),
  title: message("Title", "Título"),
  loading: message("Loading…", "Carregando…"),
  search: message("Search", "Buscar"),
  privacy: (source: string) =>
    message(
      `Only this title is sent to ${source}, and only when you search. The cover you pick is saved on this machine.`,
      `Só este título vai para o ${source}, e só ao buscar. A capa escolhida fica neste computador.`,
    ),
  none: message("No covers", "Nenhuma capa"),
  noneHint: message(
    "Try the original title, or a shorter one.",
    "Tente o título original ou um mais curto.",
  ),
  found: message("Covers found", "Capas encontradas"),
};
