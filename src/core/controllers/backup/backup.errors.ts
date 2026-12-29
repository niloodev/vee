import { message } from "@/shared/i18n";

export const backupErrors = {
  storageNotFound: message(
    "Could not find the library folder",
    "Não foi possível encontrar a pasta da biblioteca",
  ),
  backupNotCreated: message(
    "Could not back up your library, so nothing was changed. Check the free disk space",
    "O backup falhou, então nada mudou. Confira o espaço em disco",
  ),
  pickerNotOpened: message(
    "Could not open the file picker",
    "Não foi possível abrir o seletor de arquivos",
  ),
  folderNotRead: message(
    "Could not find out which folder keeps the copies",
    "Não foi possível descobrir qual pasta guarda as cópias",
  ),
  folderNotSaved: message(
    "Could not save this choice. Check the free disk space",
    "Não foi possível guardar essa escolha. Confira o espaço em disco",
  ),
  folderMissing: message(
    "The backup folder is not there anymore. Bring it back or choose another one",
    "A pasta de backup não está mais lá. Traga a pasta de volta ou escolha outra",
  ),
  notCopied: message(
    "Could not write to the backup folder. Check the free space and if it can be changed",
    "Não foi possível gravar na pasta de backup. Confira o espaço e se ela pode ser alterada",
  ),
  notListed: message(
    "Could not list the backups",
    "Não foi possível listar os backups",
  ),
  notRead: message(
    "Could not read this backup. If it is in the cloud, check the connection",
    "Não foi possível ler este backup. Se ele está na nuvem, confira a conexão",
  ),
  notABackup: message(
    "This file is not a backup of Vee",
    "Este arquivo não é um backup do Vee",
  ),
  damaged: message(
    "This backup is damaged. Try another one",
    "Este backup está danificado. Tente outro",
  ),
  newer: message(
    "This backup came from a newer version. Update Vee and try again",
    "Este backup veio de uma versão mais nova. Atualize o Vee e tente de novo",
  ),
  notReplaced: message(
    "Could not restore the backup, and your library is still the same. Try again",
    "Não foi possível restaurar o backup, e sua biblioteca continua a mesma. Tente de novo",
  ),
};
