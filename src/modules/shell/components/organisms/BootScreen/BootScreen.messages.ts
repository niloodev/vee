import { message } from "@/shared/i18n";

export const messages = {
  mounting: message("mounting library.db", "montando library.db"),
  indexing: message("indexing titles", "indexando títulos"),
  media: message("loading media module", "carregando módulo de mídia"),
  games: message("loading games module", "carregando módulo de jogos"),
  display: message(
    "calibrating phosphor display",
    "calibrando tela de fósforo",
  ),
  ready: message("ready", "pronto"),
  done: message("Ready", "Pronto"),
  syncing: message("Syncing local data", "Sincronizando dados locais"),
  booting: message("Booting local library", "Iniciando biblioteca local"),
  progress: message("Opening Vee", "Abrindo o Vee"),
};
