import { message, perLocale } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

/** A moment as people say it: the hour when it was today, the date before that. */
export const formatMoment = (moment: string, now = new Date()): Message => {
  const date = new Date(moment);
  const time = perLocale((locale) =>
    date.toLocaleTimeString(locale, { timeStyle: "short" }),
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
