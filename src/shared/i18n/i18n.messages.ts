import { message } from "./i18n.utils";

/** Fixed texts of frog-ui components, passed to their `*Label` props. */
export const frogMessages = {
  clear: message("Clear", "Limpar"),
  increase: message("Increase", "Aumentar"),
  decrease: message("Decrease", "Diminuir"),
  score: (score: number, max: number) =>
    message(`${score} of ${max}`, `${score.toLocaleString("pt-BR")} de ${max}`),
  removeTag: (tag: string) => message(`Remove ${tag}`, `Remover ${tag}`),
  repeatedTag: (tag: string) =>
    message(`${tag} is already there`, `${tag} já está na lista`),
  addedTags: (tags: string[]) =>
    message(`Added ${tags.join(", ")}`, `Adicionado: ${tags.join(", ")}`),
  removedTag: (tag: string) => message(`Removed ${tag}`, `Removido: ${tag}`),
  copy: message("Copy", "Copiar"),
  copied: message("Copied", "Copiado"),
  copyFailed: message(
    "Could not copy. The text is selected: press Ctrl+C",
    "Não deu para copiar. O texto está selecionado: aperte Ctrl+C",
  ),
  reveal: message("Show what was typed", "Mostrar o que foi digitado"),
  capsLock: message("Caps Lock is on", "Caps Lock ligado"),
  closeDialog: message("Close dialog", "Fechar diálogo"),
  notices: message("Notices", "Avisos"),
  dismiss: message("Dismiss", "Dispensar"),
  stepDone: message("done", "concluído"),
  stepInvalid: message("needs attention", "precisa de atenção"),
  cancel: message("Cancel", "Cancelar"),
  back: message("Back", "Voltar"),
};

/** Names of places that more than one module points to. */
export const commonMessages = {
  settings: message("Settings", "Configurações"),
};
