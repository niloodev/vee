import { message } from "@/shared/i18n";

export const messages = {
  enable: message("Enable MCP server", "Ligar servidor MCP"),
  about: message(
    "Lets AI clients on this machine read, add and update your library while Vee is open. They cannot delete items or change how games are launched.",
    "Com o Vee aberto, clientes de IA deste computador podem ler, adicionar e atualizar itens. Não podem excluir nem mudar como os jogos abrem.",
  ),
  unsaved: message("Save to apply this change", "Salve para aplicar"),
  running: message("The server is running", "Servidor ligado"),
  connection: message("Connection", "Conexão"),
  url: message("Server URL", "URL do servidor"),
  key: message(
    "Access key · sent as a Bearer token",
    "Chave de acesso · token Bearer",
  ),
  newKey: message("New key", "Nova chave"),
  quickStart: message("Quick start", "Primeiros passos"),
  share: message(
    "Add this to the settings of your MCP client. Whoever has the key can change your library, so do not share it.",
    "Cole nas configurações do cliente MCP. Quem tem a chave pode mudar sua biblioteca: não compartilhe.",
  ),
  copy: message("Copy configuration", "Copiar configuração"),
};
