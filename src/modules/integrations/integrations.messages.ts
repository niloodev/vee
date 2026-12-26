import { message } from "@/shared/i18n";

export const integrationMessages = {
  integrations: message("Integrations", "Integrações"),
  reconnect: message("Reconnect", "Reconectar"),
  choose: message("Choose what comes in", "Escolher o que entra"),
  expired: (service: string) =>
    message(
      `Vee lost access to ${service}`,
      `O Vee perdeu o acesso à conta: ${service}`,
    ),
  expiredHint: message(
    "Connect again to keep your library up to date.",
    "Conecte de novo para manter a biblioteca em dia.",
  ),
  offline: (service: string) =>
    message(
      `Could not reach ${service}. Check your connection and try again`,
      `Sem resposta: ${service}. Confira a conexão e tente de novo`,
    ),
};
