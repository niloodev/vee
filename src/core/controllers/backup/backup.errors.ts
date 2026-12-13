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
};
