import { message } from "@/shared/i18n";

export const messages = {
  remove: (tag: string) => message(`Remove ${tag}`, `Remover ${tag}`),
  addTo: (label: string) => message(`Add to ${label}`, `Adicionar a ${label}`),
  suggested: message("Suggested:", "Sugestões:"),
};
