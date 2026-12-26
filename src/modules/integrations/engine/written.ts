import { z } from "zod";

import type { IItem } from "@/core/models/items";
import type { TitleDetails } from "@/modules/integrations/integrations.types";

const writtenSchema = z.object({
  title: z.string(),
  summary: z.string(),
  genres: z.string(),
  cover: z.number(),
  banner: z.number(),
});

const summaryOf = (item: IItem) =>
  item.domain === "media" ? item.synopsis : item.description;

const snapshotOf = (item: IItem): z.infer<typeof writtenSchema> => ({
  title: item.title,
  summary: summaryOf(item),
  genres: JSON.stringify(item.genres),
  cover: item.cover.length,
  banner: item.banner.length,
});

/** Remembers what Vee wrote from a fallback, to tell it from what the person changes later. */
export const writtenIn = (item: IItem, isComplete: boolean) =>
  isComplete ? "" : JSON.stringify(snapshotOf(item));

const readWritten = (text: string) => {
  try {
    return writtenSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** Replaces what came from a fallback with the right details, field by field, leaving alone what the person changed. */
export const completeItem = (
  item: IItem,
  written: string,
  details: TitleDetails,
): IItem => {
  const before = readWritten(written);
  if (!before) return item;
  const now = snapshotOf(item);
  const isUntouched = (field: keyof typeof before) =>
    before[field] === now[field];
  const { title, summary, genres, cover, banner } = details;

  const completed = {
    ...item,
    title: isUntouched("title") && title ? title : item.title,
    genres: isUntouched("genres") && genres.length > 0 ? genres : item.genres,
    cover: isUntouched("cover") && cover ? cover : item.cover,
    banner: isUntouched("banner") && banner ? banner : item.banner,
  };
  if (!isUntouched("summary") || !summary) return completed;
  return completed.domain === "media"
    ? { ...completed, synopsis: summary }
    : { ...completed, description: summary };
};
