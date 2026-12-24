import { searchMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  searchShort: message("Search", "Buscar"),
  ...searchMessages,
};
