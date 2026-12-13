import { domainMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...domainMessages,
  media: message("Media", "Mídia"),
  watching: message("Watching", "Assistindo"),
  backlog: message("Backlog", "Na fila"),
  completed: message("Completed", "Concluídos"),
  dropped: message("Dropped", "Abandonados"),
  series: message("Series", "Séries"),
  film: message("Film", "Filmes"),
  podcast: message("Podcast", "Podcasts"),
  videoSeries: message("Video series", "Séries de vídeos"),
  one: message("title", "título"),
  many: message("titles", "títulos"),
  search: message("Search your library", "Buscar na biblioteca"),
  add: message("Add title", "Novo título"),
  all: message("All titles", "Todos os títulos"),
  none: message("No titles", "Nenhum título"),
  heading: message("The library", "A biblioteca"),
  librarySubtitle: message(
    "Everything you're tracking",
    "Tudo o que você acompanha",
  ),
  watchingSubtitle: message(
    "Pick up where you left off",
    "Continue de onde parou",
  ),
  backlogSubtitle: message("Queued up for later", "Guardados para depois"),
  completedSubtitle: message("Done and rated", "Vistos e avaliados"),
  droppedSubtitle: message(
    "Not for you, at least for now",
    "Não são para você, por enquanto",
  ),
  archivedSubtitle: message(
    "Out of sight, kept on record",
    "Fora de vista, mas registrados",
  ),
  nowWatching: message("Now watching", "Assistindo agora"),
  hours: message("Hours this month", "Horas neste mês"),
  continue: message("Continue watching", "Continuar assistindo"),
};
