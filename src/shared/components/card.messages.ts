import { message } from "@/shared/i18n";

export const cardMessages = {
  open: (title: string) => message(`Open ${title}`, `Abrir ${title}`),
  unrated: message("Unrated", "Sem nota"),
};
