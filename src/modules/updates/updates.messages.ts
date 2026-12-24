import { message } from "@/shared/i18n";

export const updateMessages = {
  available: (version: string) =>
    message(`Vee ${version} is available`, `Vee ${version} disponível`),
  seeNews: message("See what is new", "Ver novidades"),
  checking: message("Checking for updates", "Procurando atualizações"),
  current: message("Vee is up to date", "O Vee está atualizado"),
  openReleases: message("Open GitHub", "Abrir o GitHub"),
};
