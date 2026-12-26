import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { formatMoment } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  ...integrationMessages,
  reconnectTo: (service: string) =>
    message(`Reconnect: ${service}`, `Reconectar: ${service}`),
  update: message("Update from your accounts", "Atualizar das suas contas"),
  updated: (lastSyncAt: string) => {
    const at = formatMoment(lastSyncAt);
    return message(`Updated ${at.en}`, `Atualizado ${at["pt-BR"]}`);
  },
};
