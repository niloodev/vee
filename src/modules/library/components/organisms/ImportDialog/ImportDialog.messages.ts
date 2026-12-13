import { message } from "@/shared/i18n";

export const messages = {
  dialog: message("Import library", "Importar biblioteca"),
  close: message("Close", "Fechar"),
  cancel: message("Cancel", "Cancelar"),
  importing: message("Importing…", "Importando…"),
  import: message("Import", "Importar"),
  reading: message("Reading the file…", "Lendo o arquivo…"),
  nothing: message(
    "There is nothing to import in this file",
    "Não há nada para importar neste arquivo",
  ),
  leftOut: message(
    "Will be left out, because the data is not valid",
    "Ficam de fora, por dados inválidos",
  ),
  historyLeftOut: (count: number) =>
    message(
      `Entries of the watch history that are not valid and will be left out: ${count}`,
      `Registros inválidos do histórico, que ficam de fora: ${count}`,
    ),
  about: message(
    "Items that already exist are replaced by the ones in the file. Everything else stays. Your library is backed up first.",
    "Itens que já existem são trocados pelos do arquivo. O resto fica. Um backup é feito antes.",
  ),
  done: message("Import finished", "Importação concluída"),
  notSaved: message("Could not be saved", "Não foi possível salvar"),
};
