import { z } from "zod";

import type { IItem } from "@/core/models/items";
import type { TitleDetails } from "@/modules/integrations/integrations.types";

/** Null is a field the person wrote: nothing replaces it. */
const writtenSchema = z.object({
  title: z.string().nullable(),
  summary: z.string().nullable(),
  genres: z.string().nullable(),
  cover: z.number().nullable(),
  banner: z.number().nullable(),
});

type Written = z.infer<typeof writtenSchema>;

const NOTHING: Written = {
  title: null,
  summary: null,
  genres: null,
  cover: null,
  banner: null,
};
const EMPTY: Written = {
  title: "",
  summary: "",
  genres: "[]",
  cover: 0,
  banner: 0,
};
const FIELDS = Object.keys(NOTHING) as (keyof Written)[];

const summaryOf = (item: IItem) =>
  item.domain === "media" ? item.synopsis : item.description;

const snapshotOf = (item: IItem): Written => ({
  title: item.title,
  summary: summaryOf(item),
  genres: JSON.stringify(item.genres),
  cover: item.cover.length,
  banner: item.banner.length,
});

const readWritten = (text: string) => {
  try {
    return writtenSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** Remembers what Vee wrote from a fallback in a new item, to tell it from what the person changes later. */
export const writtenIn = (item: IItem) => JSON.stringify(snapshotOf(item));

/** The same for an item that was already there: only what Vee filled in, or what is still empty, waits for better details. */
export const writtenOver = (before: IItem, after: IItem, known = "") => {
  const [was, is] = [snapshotOf(before), snapshotOf(after)];
  const already = readWritten(known) ?? NOTHING;
  const isOurs = (field: keyof Written) =>
    was[field] !== is[field] ||
    is[field] === EMPTY[field] ||
    is[field] === already[field];
  return JSON.stringify({
    ...is,
    ...Object.fromEntries(
      FIELDS.filter((field) => !isOurs(field)).map((field) => [field, null]),
    ),
  });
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
  const isUntouched = (field: keyof Written) => before[field] === now[field];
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
