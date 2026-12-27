import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { updatedLabel } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  ...integrationMessages,
  reconnectTo: (service: string) =>
    message(`Reconnect: ${service}`, `Reconectar: ${service}`),
  update: message(
    "Update your connected services",
    "Atualizar os serviços conectados",
  ),
  updated: updatedLabel,
};
