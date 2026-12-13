import { message } from "@/shared/i18n";

export const messages = {
  notAnExport: message(
    "This file is not a Vee export",
    "Este arquivo não é uma exportação do Vee",
  ),
  newerVersion: message(
    "This file comes from a newer version of Vee. Update the app",
    "Este arquivo é de uma versão mais nova do Vee. Atualize o app",
  ),
  notJson: message(
    "This file is not valid JSON",
    "Este arquivo não é um JSON válido",
  ),
  noTitle: (position: number) =>
    message(`Item ${position}, with no title`, `Item ${position}, sem título`),
  tooLarge: message(
    "This file is larger than 200 MB",
    "Este arquivo tem mais de 200 MB",
  ),
  notRead: message(
    "Could not read this file. Choose it again",
    "Não foi possível ler este arquivo. Escolha de novo",
  ),
  history: message("Part of the watch history", "Parte do histórico"),
};
