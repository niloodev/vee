import { message } from "@/shared/i18n";

export const messages = {
  dialog: (name: string) => message(`Your key: ${name}`, `Sua chave: ${name}`),
  openPage: message("Open the page", "Abrir a página"),
  field: message("Key", "Chave"),
  fieldHint: message(
    "Paste it here with Ctrl+V: Vee tests it right away",
    "Cole aqui com Ctrl+V: o Vee testa na hora",
  ),
  tooLong: message(
    "This is longer than the key. Copy only the key, without the text around it",
    "Isto é maior que a chave. Copie só a chave, sem o texto em volta",
  ),
  testing: message("Testing the key…", "Testando a chave…"),
  test: message("Test and save", "Testar e salvar"),
  cancel: message("Cancel", "Cancelar"),
};
