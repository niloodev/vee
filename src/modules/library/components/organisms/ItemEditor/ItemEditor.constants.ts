import { colorNames } from "@/shared/components/molecules";
import type { ColorPreset } from "@/shared/components/molecules";
import { message, untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";
import type { DomainId } from "@/shared/types";

export const GAME_COLORS: ColorPreset[] = [
  { value: "#4d8bff", label: colorNames.blue },
  { value: "#a06bff", label: colorNames.purple },
  { value: "#e16bd0", label: colorNames.magenta },
  { value: "#ff6b6b", label: colorNames.red },
  { value: "#f5c451", label: colorNames.amber },
  { value: "#4ee98a", label: colorNames.green },
  { value: "#5cc8e8", label: colorNames.cyan },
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
