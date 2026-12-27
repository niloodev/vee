import { message } from "@/shared/i18n";

export const messages = {
  on: message("Key saved", "Chave salva"),
  off: message("No key", "Sem chave"),
  saved: (name: string) =>
    message(
      `${name} key saved. The search already uses it`,
      `Chave guardada: ${name}. A busca já usa`,
    ),
  removed: (name: string) =>
    message(`${name} key removed`, `Chave removida: ${name}`),
  undo: message("Undo", "Desfazer"),
  add: message("Add a key", "Pôr uma chave"),
  change: message("Change", "Trocar"),
  remove: message("Remove", "Remover"),
  addFor: (name: string) =>
    message(`Add a key: ${name}`, `Pôr uma chave: ${name}`),
  changeFor: (name: string) =>
    message(`Change the key: ${name}`, `Trocar a chave: ${name}`),
  removeFor: (name: string) =>
    message(`Remove the key: ${name}`, `Remover a chave: ${name}`),
};
