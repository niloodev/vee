import { message } from "@/shared/i18n";

export const mcpErrors = {
  portInUse: message(
    "Port 2215 is in use by another program, so the MCP server did not start",
    "Servidor MCP parado: outro programa usa a porta 2215",
  ),
  notStarted: message(
    "The MCP server did not start",
    "O servidor MCP não iniciou",
  ),
  notStopped: message(
    "The MCP server did not stop. Close Vee to stop it",
    "O servidor MCP não parou. Feche o Vee para pará-lo",
  ),
};
