import { message } from "@/shared/i18n";

export const messages = {
  custom: (label: string) =>
    message(`${label}: custom color`, `${label}: cor personalizada`),
  none: message("None", "Nenhuma"),
  reset: message("Reset", "Restaurar"),
  resetLabel: (label: string) =>
    message(`Reset ${label}`, `Restaurar ${label}`),
  tooDark: message(
    "This color is too dark for text in this color to be easy to read",
    "Cor escura demais: o texto fica difícil de ler",
  ),
};
