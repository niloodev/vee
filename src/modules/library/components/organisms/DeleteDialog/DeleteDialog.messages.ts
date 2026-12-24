import { itemMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  dialog: message("Delete item", "Excluir item"),
  delete: itemMessages.delete,
  warning: message(
    "This cannot be undone. Archive it instead to keep it on record.",
    "Não dá para desfazer. Se preferir manter o registro, arquive.",
  ),
};
