import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  folderTitle: message("Backup in a folder", "Backup numa pasta"),
  folderAbout: message(
    "Once a day, Vee puts a copy of your library in a folder you choose. If it belongs to OneDrive, Google Drive or Dropbox, the copy goes to the cloud with it.",
    "Uma vez por dia, o Vee põe uma cópia da sua biblioteca numa pasta que você escolhe. Se ela for do OneDrive, do Google Drive ou do Dropbox, a cópia vai para a nuvem junto.",
  ),
  off: message("Off", "Desligado"),
  on: message("On", "Ligado"),
  copying: message("Copying", "Copiando"),
  gone: message("Folder not found", "Pasta não encontrada"),
  unknown: message("Could not check", "Não deu para conferir"),
  choose: message("Choose a folder", "Escolher uma pasta"),
  change: message("Change folder", "Trocar a pasta"),
  copyNow: message("Back up now", "Fazer backup agora"),
  turnOff: message("Turn off", "Desligar"),
  lastCopy: (at: Message) =>
    message(`Last copy ${at.en}`, `Última cópia ${at["pt-BR"]}`),
  noCopy: message("No copy yet", "Nenhuma cópia ainda"),
  unseen: message(
    "The copies cannot be seen right now",
    "Não dá para ver as cópias agora",
  ),
  copied: message("Backup done", "Backup feito"),
  turnOffDialog: message(
    "Turn off the backup in a folder?",
    "Desligar o backup numa pasta?",
  ),
  turnOffAbout: message(
    "Vee stops making new copies. The ones already made stay in the folder.",
    "O Vee para de fazer cópias novas. As que já foram feitas ficam na pasta.",
  ),
  about: message(
    "Vee keeps the copies of the last 10 days with a backup, one a day for each computer, without your keys. It cannot see if the copies reached the cloud: check in your cloud app.",
    "Ficam as cópias dos 10 últimos dias com backup, uma por dia e por computador, sem as suas chaves. O Vee não vê se as cópias chegaram à nuvem: confira no programa dela.",
  ),
  restoreTitle: message("Restore a backup", "Restaurar um backup"),
  restoreAbout: message(
    "Go back to a backup from this computer, from the folder or from a file",
    "Volte para um backup deste computador, da pasta ou de um arquivo",
  ),
  restore: message("Restore", "Restaurar"),
};
