import { message, untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  settingsDialog: message("Settings", "Configurações"),
  discardDialog: message("Discard changes", "Descartar mudanças"),
  profile: message("Profile", "Perfil"),
  games: message("Games", "Jogos"),
  covers: message("Covers", "Capas"),
  theme: message("Theme", "Tema"),
  mcp: untranslated("MCP"),
  data: message("Data", "Dados"),
  cancel: message("Cancel", "Cancelar"),
  close: message("Close", "Fechar"),
  save: message("Save", "Salvar"),
  discard: message("Discard", "Descartar"),
  keepEditing: message("Keep editing", "Continuar editando"),
  discardQuestion: message(
    "Your changes in Settings were not saved. Discard them?",
    "Suas mudanças em Configurações não foram salvas. Descartar?",
  ),
  clearLibrary: message("Clear library", "Limpar biblioteca"),
  clearQuestion: (items: Message) =>
    message(
      `Delete everything (${items.en}) and the watch history? Your profile stays. A backup is kept.`,
      `Excluir tudo (${items["pt-BR"]}) e o histórico? Seu perfil fica. Um backup é guardado.`,
    ),
  saved: message("Settings saved", "Configurações salvas"),
  newKey: message(
    "New key ready. Save to apply it",
    "Chave nova pronta. Salve para aplicar",
  ),
  copied: message("Copied", "Copiado"),
  notCopied: message(
    "Could not copy. Select the text instead",
    "Não foi possível copiar. Selecione o texto",
  ),
  exported: message(
    "Exported to your Downloads folder",
    "Exportada para a sua pasta Downloads",
  ),
  cleared: message("Library cleared", "Biblioteca limpa"),
};
