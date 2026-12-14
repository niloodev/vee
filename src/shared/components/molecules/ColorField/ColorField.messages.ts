import { message } from "@/shared/i18n";

export const messages = {
  useDefault: message("Use the default color", "Voltar à cor padrão"),
  clearColor: message("Clear color", "Limpar cor"),
  defaultLabel: (label: string) =>
    message(`${label}: use the default color`, `${label}: voltar à cor padrão`),
  clearLabel: (label: string) =>
    message(`${label}: clear color`, `${label}: limpar cor`),
  tooDark: message(
    "This color is too dark: buttons and highlights fade. Pick a lighter shade.",
    "Cor escura demais: botões e destaques ficam apagados. Escolha um tom mais claro.",
  ),
  noColor: message("No color", "Sem cor"),
  open: (label: string) => message(`Choose ${label}`, `Escolher ${label}`),
  colors: message("Colors", "Cores"),
  invalid: message("Use a code such as #4ee98a", "Use um código como #4ee98a"),
  shade: message("Shade", "Tom"),
  shadeValue: (saturation: number, brightness: number) =>
    message(
      `Saturation ${saturation}%, brightness ${brightness}%`,
      `Saturação ${saturation}%, brilho ${brightness}%`,
    ),
  hue: message("Hue", "Matiz"),
  swatches: message("Ready colors", "Cores prontas"),
  eyeDropper: message("Pick from the screen", "Pegar da tela"),
};

/** Names of the ready colors, read aloud in place of the code. */
export const colorNames = {
  green: message("Green", "Verde"),
  mint: message("Mint", "Menta"),
  cyan: message("Cyan", "Ciano"),
  amber: message("Amber", "Âmbar"),
  magenta: message("Magenta", "Magenta"),
  red: message("Red", "Vermelho"),
  blue: message("Blue", "Azul"),
  skyBlue: message("Sky blue", "Azul-claro"),
  purple: message("Purple", "Roxo"),
};
