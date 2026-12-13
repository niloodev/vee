import { message } from "@/shared/i18n";

export const messages = {
  title: message("Accent colors", "Cores de destaque"),
  media: message("Media accent", "Destaque de Mídia"),
  mediaHint: message(
    "The color of Media: sidebar, badges, glows and focus rings while you are in Media.",
    "A cor de Mídia: lateral, selos, brilhos e anel de foco enquanto você está em Mídia.",
  ),
  games: message("Games accent", "Destaque de Jogos"),
  gamesHint: message(
    "The color of Games: sidebar, cards and glows while you are in Games.",
    "A cor de Jogos: lateral, cartões e brilhos enquanto você está em Jogos.",
  ),
  preview: message(
    "Colors preview right away. Save to keep them.",
    "As cores aparecem na hora. Salve para mantê-las.",
  ),
};
