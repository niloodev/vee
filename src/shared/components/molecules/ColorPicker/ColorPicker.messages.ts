import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

/** Names of the colors offered, because a code says nothing when it is read aloud. */
export const COLOR_NAMES: Partial<Record<string, Message>> = {
  "#4ee98a": message("Green", "Verde"),
  "#6bffa3": message("Light green", "Verde-claro"),
  "#5cc8e8": message("Cyan", "Ciano"),
  "#f5c451": message("Amber", "Âmbar"),
  "#e16bd0": message("Pink", "Rosa"),
  "#ff6b6b": message("Red", "Vermelho"),
  "#4d8bff": message("Blue", "Azul"),
  "#7aa8ff": message("Light blue", "Azul-claro"),
  "#a06bff": message("Purple", "Roxo"),
};

export const messages = {
  custom: (label: string) =>
    message(`${label}: custom color`, `${label}: cor personalizada`),
  none: message("None", "Nenhuma"),
  default: message("Default", "Padrão"),
  clear: message("Clear", "Limpar"),
  defaultLabel: (label: string) =>
    message(`Default for ${label}`, `Padrão de ${label}`),
  clearLabel: (label: string) => message(`Clear ${label}`, `Limpar ${label}`),
  tooDark: message(
    "This color is too dark for text in this color to be easy to read",
    "Cor escura demais: o texto fica difícil de ler",
  ),
};
