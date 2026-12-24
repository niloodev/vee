import { message } from "@/shared/i18n";

export const messages = {
  updateTo: (version: string) =>
    message(`Update to ${version}`, `Atualizar para ${version}`),
  check: message("Check for updates", "Procurar atualizações"),
};
