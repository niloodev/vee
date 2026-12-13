import { message, untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";
import type { DomainId } from "@/shared/types";

export const GAME_COLORS = [
  "#4d8bff",
  "#a06bff",
  "#e16bd0",
  "#ff6b6b",
  "#f5c451",
  "#4ee98a",
  "#5cc8e8",
];

export const GENRE_SUGGESTIONS: Record<DomainId, Message[]> = {
  media: [
    message("Sci-Fi", "Ficção científica"),
    untranslated("Drama"),
    message("Comedy", "Comédia"),
    message("Thriller", "Suspense"),
    message("Documentary", "Documentário"),
    message("Fantasy", "Fantasia"),
    message("Horror", "Terror"),
    untranslated("Crime"),
    message("Animation", "Animação"),
  ],
  games: [
    message("Action", "Ação"),
    untranslated("RPG"),
    untranslated("Metroidvania"),
    untranslated("Roguelike"),
    message("Strategy", "Estratégia"),
    message("Shooter", "Tiro"),
    message("Platformer", "Plataforma"),
    message("Puzzle", "Quebra-cabeça"),
    message("Adventure", "Aventura"),
    untranslated("Indie"),
  ],
};
