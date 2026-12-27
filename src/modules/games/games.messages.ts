import { domainMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...domainMessages,
  games: message("Games", "Jogos"),
  installed: message("Installed", "Instalados"),
  uninstalled: message("Not installed", "Não instalados"),
  native: message("Native", "Nativos"),
  emulated: message("Emulated", "Emulados"),
  one: message("game", "jogo"),
  many: message("games", "jogos"),
  search: message("Search your games", "Buscar nos jogos"),
  add: message("Add game", "Novo jogo"),
  all: message("All games", "Todos os jogos"),
  none: message("No games", "Nenhum jogo"),
  heading: message("Game library", "Biblioteca de jogos"),
  librarySubtitle: message(
    "Everything in your collection",
    "Tudo da sua coleção",
  ),
  installedSubtitle: message("On disk", "No disco"),
  uninstalledSubtitle: message(
    "Yours, but not on this computer",
    "Seus, mas fora deste computador",
  ),
  uninstalledHint: message(
    "Games you have but did not install show up here.",
    "Os jogos que você tem, mas não instalou, aparecem aqui.",
  ),
  archivedSubtitle: message(
    "Out of the way, kept on record",
    "Fora da coleção, mas registrados",
  ),
  genres: message("Genres", "Gêneros"),
  jumpBack: message("Jump back in", "Voltar a jogar"),
  launch: message("Launch", "Jogar"),
};
