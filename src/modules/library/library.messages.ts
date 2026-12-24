import type { CoverShape } from "@/core/models/covers";
import type { IGameItem, IMediaItem } from "@/core/models/items";
import { message, untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const TYPE_LABELS: Record<
  IMediaItem["type"] | IGameItem["gameType"],
  Message
> = {
  Series: message("Series", "Série"),
  Film: message("Film", "Filme"),
  Podcast: untranslated("Podcast"),
  "Video series": message("Video series", "Série de vídeos"),
  Native: message("Native", "Nativo"),
  Emulated: message("Emulated", "Emulado"),
};

export const UNIT_LABELS: Record<IMediaItem["unit"], Message> = {
  eps: untranslated("eps"),
  videos: message("videos", "vídeos"),
  min: untranslated("min"),
};

const ONE_UNIT: Record<IMediaItem["unit"], Message> = {
  eps: untranslated("ep"),
  videos: message("video", "vídeo"),
  min: untranslated("min"),
};

export const unitLabel = (unit: IMediaItem["unit"], count: number) =>
  (count === 1 ? ONE_UNIT : UNIT_LABELS)[unit];

export const fieldMessages = {
  rating: message("Your rating", "Sua nota"),
  noRating: message("No rating", "Sem nota"),
  genres: message("Genres", "Gêneros"),
  genresHint: message("add a genre, Enter to confirm", "novo gênero + Enter"),
  platform: message("Platform", "Plataforma"),
  developer: message("Developer", "Desenvolvedora"),
  publisher: message("Publisher", "Distribuidora"),
};

export const itemMessages = {
  open: message("Open", "Abrir"),
  launch: message("Launch", "Jogar"),
  edit: message("Edit", "Editar"),
  archive: message("Archive", "Arquivar"),
  restore: message("Restore", "Restaurar"),
  delete: message("Delete", "Excluir"),
  status: message("Status", "Estado"),
  markWatched: message("Mark as watched", "Já assisti"),
};

export const searchMessages: Record<CoverShape, Message> = {
  cover: message("Search cover", "Buscar capa"),
  banner: message("Search wide cover", "Buscar capa horizontal"),
  icon: message("Search icon", "Buscar ícone"),
};

export const browseMessages = {
  view: message("View", "Visualização"),
  sortBy: message("Sort by", "Ordenar por"),
  clearSearch: message("Clear search and filters", "Limpar busca e filtros"),
};

export const domainMessages = {
  types: message("Types", "Tipos"),
  library: message("Library", "Biblioteca"),
  archived: message("Archived", "Arquivados"),
  emptyHint: message("Nothing here yet.", "Nada por aqui ainda."),
  avgRating: message("Avg rating", "Nota média"),
};

export const messages = {
  today: message("today", "hoje"),
  yesterday: message("yesterday", "ontem"),
  daysAgo: (days: number) => message(`${days} days ago`, `há ${days} dias`),
  archivedElsewhere: message(
    "Archived titles live in Archived",
    "Os arquivados ficam na aba Arquivados",
  ),
};
