import type { BackupFile } from "@/core/models/backup";
import { perLocale, untranslated } from "@/shared/i18n";

import { messages } from "./RestoreDialog.messages";

const MEGABYTE = 1024 * 1024;

export const idOf = ({ place, name }: BackupFile) => `${place}/${name}`;

export const originOf = ({ place, computer, isOwn }: BackupFile) => {
  if (place === "computer") return messages.thisComputer;
  const where = place === "folder" ? messages.folder : messages.file;
  if (isOwn) return messages.ownCopy(where);
  return computer ? messages.copyOf(where, computer) : where;
};

/** The date of a backup, or the name of a file that does not say it. */
export const whenOf = ({ takenAt, name }: BackupFile) =>
  takenAt === null
    ? untranslated(name)
    : perLocale((locale) =>
        new Date(takenAt).toLocaleString(locale, {
          dateStyle: "medium",
          timeStyle: "short",
        }),
      );

export const sizeOf = ({ size }: BackupFile) =>
  perLocale(
    (locale) =>
      `${(size / MEGABYTE).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`,
  );
