import type { IItem } from "@/core/models/items";
import { itemSchema } from "@/core/models/items";
import type { IProgressEntry } from "@/core/models/progress";
import { progressEntrySchema } from "@/core/models/progress";
import { normalizeItem, trustAfterImport } from "@/modules/library/rules";

import type { ImportPlan, LibraryFileResult } from "./transfer.types";

const FILE_VERSION = 1;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const describeKey = (item: IItem) =>
  JSON.stringify([
    item.domain,
    item.domain === "media" ? item.type : item.gameType,
    item.title.toLowerCase(),
    item.year ?? null,
  ]);

export const buildLibraryFile = (
  items: IItem[],
  progress: IProgressEntry[],
  exportedAt: string,
) =>
  JSON.stringify(
    {
      app: "vee",
      version: FILE_VERSION,
      exportedAt,
      items: items.map((item) => ({ ...item, id: undefined })),
      progress,
    },
    null,
    2,
  );

export const parseLibraryFile = (text: string): LibraryFileResult => {
  try {
    const content: unknown = JSON.parse(text);
    if (!isRecord(content) || !Array.isArray(content.items))
      return { ok: false, error: "This file is not a Vee export" };
    if (typeof content.version === "number" && content.version > FILE_VERSION)
      return {
        ok: false,
        error: "This file comes from a newer version of Vee. Update the app",
      };
    return {
      ok: true,
      items: content.items,
      progress: Array.isArray(content.progress) ? content.progress : [],
    };
  } catch {
    return { ok: false, error: "This file is not valid JSON" };
  }
};

const titleOf = (raw: unknown, index: number) => {
  const title = isRecord(raw) ? raw.title : undefined;
  return typeof title === "string" && title.trim()
    ? title.trim().slice(0, 80)
    : `Item ${index + 1}, with no title`;
};

/** Matches each item of the file with the library: by uid, or by domain, type, title and year when the file has no uid. */
export const planImport = (
  file: { items: unknown[]; progress: unknown[] },
  current: IItem[],
): ImportPlan => {
  const byUid = new Map(current.map((item) => [item.uid, item]));
  const byKey = new Map(current.map((item) => [describeKey(item), item]));
  const planned = new Map<string, IItem>();
  const rejected: string[] = [];

  file.items.forEach((raw, index) => {
    const parsed = itemSchema.safeParse(
      isRecord(raw) ? { ...raw, id: undefined } : raw,
    );
    if (!parsed.success) {
      rejected.push(titleOf(raw, index));
      return;
    }
    const item = normalizeItem(parsed.data);
    const stored = item.uid
      ? byUid.get(item.uid)
      : byKey.get(describeKey(item));
    const trusted =
      item.domain === "games"
        ? trustAfterImport(
            item,
            stored?.domain === "games" ? stored : undefined,
          )
        : item;
    planned.set(stored?.uid ?? item.uid ?? describeKey(item), {
      ...trusted,
      id: stored?.id,
      uid: stored?.uid ?? item.uid,
      createdAt: item.createdAt ?? stored?.createdAt,
    });
  });

  const items = [...planned.values()];
  const progress = file.progress.flatMap((raw) => {
    const parsed = progressEntrySchema
      .required({ uid: true, loggedAt: true })
      .safeParse(raw);
    return parsed.success ? [parsed.data] : [];
  });

  return {
    created: items.filter((item) => item.id === undefined),
    updated: items.filter((item) => item.id !== undefined),
    rejected,
    progress,
    rejectedProgress: file.progress.length - progress.length,
  };
};
