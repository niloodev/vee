import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  file: message("Library file", "Arquivo da biblioteca"),
  exportTitle: message("Export library", "Exportar biblioteca"),
  exportHint: (items: Message) =>
    message(
      `${items.en} and the watch history, as JSON`,
      `${items["pt-BR"]} e o histórico, em JSON`,
    ),
  export: message("Export", "Exportar"),
  importTitle: message("Import library", "Importar biblioteca"),
  importHint: message(
    "Merge a .json export into your library",
    "Junta um arquivo .json à biblioteca",
  ),
  import: message("Import", "Importar"),
  clearTitle: message("Clear library", "Limpar biblioteca"),
  clearHint: message(
    "Delete every title and game, keep the profile",
    "Exclui títulos e jogos. O perfil fica",
  ),
  clear: message("Clear", "Limpar"),
  backupsTitle: message("Backups", "Backups"),
  storage: message("Storage location", "Local dos dados"),
  backups: message(
    "Vee keeps a backup before big changes: the last 3 are in the “backups” folder next to it",
    "Antes de mudanças grandes, o Vee guarda um backup: os 3 últimos ficam na pasta “backups”, ao lado",
  ),
  noStorage: message(
    "The library folder is not available right now",
    "A pasta da biblioteca não está disponível agora",
  ),
  thisComputer: message("This computer", "Este computador"),
  replayTitle: message("Replay welcome setup", "Repetir as boas-vindas"),
  replayHint: message(
    "Run the first-time configuration wizard again",
    "Abre a configuração inicial de novo",
  ),
  replay: message("Replay", "Repetir"),
  privacy: message(
    "Your library stays on this device, and in the backup folder if you choose one. Cover search sends only the title you search for, and the check for updates sends nothing of yours. Connected services are only read. The addons of your Stremio get asked about your titles, and the Steam store about your games. From RecompLauncher, Vee reads the files on this computer and only downloads the images from its site.",
    "Sua biblioteca fica neste computador, e na pasta de backup se você escolher uma. A busca de capas envia só o título, e a procura por atualização não envia nada seu. Os serviços conectados são só lidos. Os addons do seu Stremio recebem a consulta dos seus títulos, e a loja da Steam, a dos seus jogos. Do RecompLauncher, o Vee lê os arquivos deste computador e só baixa as imagens do site dele.",
  ),
};
