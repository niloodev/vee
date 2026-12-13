import { message } from "./i18n.utils";

/** Fixed texts of frog-ui components, passed to their `*Label` props. */
export const frogMessages = {
  clear: message("Clear", "Limpar"),
  remove: message("Remove", "Remover"),
  increase: message("Increase", "Aumentar"),
  decrease: message("Decrease", "Diminuir"),
  score: (score: number, max: number) =>
    message(`${score} of ${max}`, `${score} de ${max}`),
  removeTag: (tag: string) => message(`Remove ${tag}`, `Remover ${tag}`),
  repeatedTag: (tag: string) =>
    message(`${tag} is already there`, `${tag} já está na lista`),
  addedTags: (tags: string[]) =>
    message(`Added ${tags.join(", ")}`, `Adicionado: ${tags.join(", ")}`),
  removedTag: (tag: string) => message(`Removed ${tag}`, `Removido: ${tag}`),
};
