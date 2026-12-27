import type { ServiceActivity } from "@/modules/integrations/store/integrationsSlice";
import { message, perLocale } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import { integrationMessages } from "./integrations.messages";

/** What a service is doing now, when there is something to say. */
export const activityLabel = ({ status }: ServiceActivity): Message | null =>
  status === "reading" || status === "syncing" || status === "importing"
    ? integrationMessages[status]
    : null;

/** A moment as people say it: the hour when it was today, the date before that. */
export const formatMoment = (moment: string, now = new Date()): Message => {
  const date = new Date(moment);
  const time = perLocale((locale) =>
    date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
  );
  if (date.toDateString() === now.toDateString())
    return message(`today at ${time.en}`, `hoje às ${time["pt-BR"]}`);

  const day = perLocale((locale) =>
    date.toLocaleDateString(locale, { day: "numeric", month: "short" }),
  );
  return message(
    `on ${day.en} at ${time.en}`,
    `em ${day["pt-BR"]} às ${time["pt-BR"]}`,
  );
};

export const updatedLabel = (lastSyncAt: string): Message => {
  const at = formatMoment(lastSyncAt);
  return message(`Updated ${at.en}`, `Atualizado ${at["pt-BR"]}`);
};
