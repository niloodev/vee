import { createBackup, getStorageInfo } from "@/core/controllers/backup";
import { createItem, updateItem } from "@/core/controllers/items";
import { addProgress, getProgress } from "@/core/controllers/progress";
import type { IItem } from "@/core/models/items";
import {
  asWhole,
  inOrder,
  reloadItems,
} from "@/modules/library/services/items";
import { loadMonthMinutes } from "@/modules/library/services/progress";
import { untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import { buildLibraryFile, parseLibraryFile, planImport } from "./libraryFile";
import { messages } from "./transfer.messages";
import type {
  ExportResult,
  ImportLibraryProps,
  ImportResult,
  ReadImportResult,
} from "./transfer.types";

const MAX_FILE_SIZE = 200 * 1024 * 1024;

export async function exportLibrary(items: IItem[]): Promise<ExportResult> {
  const progress = await getProgress();
  if ("error" in progress) return { ok: false, error: progress.error };

  return {
    ok: true,
    content: buildLibraryFile(
      items,
      progress.payload,
      new Date().toISOString(),
    ),
  };
}

export async function readImport(
  file: File,
  current: IItem[],
): Promise<ReadImportResult> {
  if (file.size > MAX_FILE_SIZE) return { ok: false, error: messages.tooLarge };

  try {
    const content = parseLibraryFile(await file.text());
    return content.ok
      ? { ok: true, plan: planImport(content, current) }
      : content;
  } catch {
    return { ok: false, error: messages.notRead };
  }
}

/** Backs up the database, then stores the plan item by item and reports what could not be stored. */
export const importLibrary = ({
  plan,
  setItems,
  setMonthMinutes,
}: ImportLibraryProps): Promise<ImportResult> =>
  asWhole(async () => {
    const backup = await inOrder(createBackup);
    if ("error" in backup) return { ok: false, error: backup.error };

    const failed: Message[] = [];
    const store = async (item: IItem, save: typeof createItem) => {
      const result = await inOrder(() => save(item));
      if ("error" in result) failed.push(untranslated(item.title));
      return !("error" in result);
    };

    let created = 0;
    for (const item of plan.created.toReversed())
      if (await store(item, createItem)) created += 1;
    let updated = 0;
    for (const item of plan.updated)
      if (await store(item, updateItem)) updated += 1;

    let history = true;
    for (const entry of plan.progress) {
      const result = await addProgress(entry);
      if ("error" in result) history = false;
    }
    if (!history) failed.push(messages.history);

    const reloaded = await reloadItems({ setItems });
    if (!reloaded.ok) return reloaded;
    await loadMonthMinutes({ setMonthMinutes });

    return { ok: true, report: { created, updated, failed } };
  });

export const readStorage = () => getStorageInfo();
