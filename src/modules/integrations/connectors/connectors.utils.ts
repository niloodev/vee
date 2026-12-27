import { MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import type { Message } from "@/shared/i18n";
import { readImage } from "@/shared/utils";
import type { ImageLimits } from "@/shared/utils";

/** A title without what changes from one place to another: accents, case and punctuation. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** The genres that fit in an item, without the empty and the repeated ones. */
export const genresOf = (names: string[]) =>
  [...new Set(names.map((name) => name.trim().slice(0, MAX_GENRE_LENGTH)))]
    .filter(Boolean)
    .slice(0, MAX_GENRES);

/** An image ready to be kept: empty when there is none or it cannot be read, null when nobody answered and it is worth asking again. */
export const loadImage = async (
  answer: Promise<{ payload: Blob } | { error: Message }>,
  limits: ImageLimits,
  missing: Message,
) => {
  const image = await answer;
  if ("error" in image) return image.error === missing ? "" : null;
  try {
    return await readImage(image.payload, limits);
  } catch {
    return "";
  }
};

/** Whether a game is opened by RecompLauncher, which can have a port of a game that Steam also sells. */
export const isRecompLauncher = (launcher: string) =>
  /(^|[\\/])recomplauncher\.exe$/i.test(launcher);
