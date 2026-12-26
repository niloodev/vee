import { message, perLocale } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

const MINUTE = 60_000;

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** A moment as people say it: how long ago when it is recent, the hour when it was today, the date before that. */
export const formatMoment = (moment: string, now = new Date()): Message => {
  const date = new Date(moment);
  const minutes = Math.floor((now.getTime() - date.getTime()) / MINUTE);
  if (minutes < 1) return message("just now", "agora mesmo");
  if (minutes < 60) return message(`${minutes} min ago`, `há ${minutes} min`);

  const time = perLocale((locale) =>
    date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
  );
  if (isSameDay(date, now))
    return message(`today at ${time.en}`, `hoje às ${time["pt-BR"]}`);
  return perLocale((locale) =>
    date.toLocaleString(locale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
};
