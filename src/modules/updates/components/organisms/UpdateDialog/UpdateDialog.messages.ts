import { message } from "@/shared/i18n";

export const messages = {
  title: message("Update Vee", "Atualizar o Vee"),
  versions: (current: string, next: string) =>
    message(
      `Version ${next}. You have ${current}.`,
      `Versão ${next}. Você tem a ${current}.`,
    ),
  noNotes: message(
    "This version came without notes. GitHub has the details.",
    "Esta versão veio sem novidades escritas. Os detalhes estão no GitHub.",
  ),
  saveFirst: message(
    "Vee closes, installs and opens again by itself. Save what you are editing first.",
    "O Vee fecha, instala e abre de novo sozinho. Antes, salve o que estiver editando.",
  ),
  downloading: message("Downloading", "Baixando"),
  installing: message(
    "Installing. Vee is about to close and open again",
    "Instalando. O Vee vai fechar e abrir de novo",
  ),
  later: message("Later", "Depois"),
  cancel: message("Cancel download", "Cancelar download"),
  update: message("Update and reopen", "Atualizar e reabrir"),
  retry: message("Try again", "Tentar de novo"),
};
