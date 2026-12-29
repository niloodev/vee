import type { ServiceActivity } from "@/modules/integrations/store/integrationsSlice";
import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";
import { formatMoment } from "@/shared/utils";

import { integrationMessages } from "./integrations.messages";

/** What a service is doing now, when there is something to say. */
export const activityLabel = ({ status }: ServiceActivity): Message | null =>
  status === "reading" || status === "syncing" || status === "importing"
    ? integrationMessages[status]
    : null;

export const updatedLabel = (lastSyncAt: string): Message => {
  const at = formatMoment(lastSyncAt);
  return message(`Updated ${at.en}`, `Atualizado ${at["pt-BR"]}`);
};
