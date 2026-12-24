import { commonMessages, message } from "@/shared/i18n";

export const messages = {
  guest: message("Guest", "Visitante"),
  domains: message("Media or games", "Mídia ou jogos"),
  side: message("Side bar", "Barra lateral"),
  places: message("Places", "Lugares"),
  menu: message("Profile", "Perfil"),
  localProfile: message("Local profile", "Perfil local"),
  ...commonMessages,
};
