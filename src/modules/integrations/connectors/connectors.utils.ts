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
