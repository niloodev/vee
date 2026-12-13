import { fetchImage, searchCovers } from "@/core/controllers/covers";
import type { CoverKeys, CoverKind } from "@/core/models/covers";
import type { IItem } from "@/core/models/items";
import { COVER_LIMITS, readImage } from "@/shared/utils";

import { messages } from "./covers.messages";
import type {
  CoverOption,
  CoverResult,
  FindCoversResult,
} from "./covers.types";

const KIND_OF_TYPE: Partial<Record<string, CoverKind>> = {
  Film: "film",
  Series: "series",
  Native: "game",
  Emulated: "game",
};

/** Podcasts and video series have no source, so they take an upload only. */
export const coverKindOf = (item: IItem) =>
  KIND_OF_TYPE[item.domain === "media" ? item.type : item.gameType];

/** Searches covers and loads their thumbnails as object URLs. Call releaseCovers when they leave the screen. */
export async function findCovers(
  kind: CoverKind,
  title: string,
  keys: CoverKeys,
): Promise<FindCoversResult> {
  const found = await searchCovers({ kind, title, keys });
  if ("error" in found) return { ok: false, error: found.error };

  const options = await Promise.all(
    found.payload.map(async (candidate): Promise<CoverOption[]> => {
      const thumb = await fetchImage(candidate.thumb);
      return "error" in thumb
        ? []
        : [{ ...candidate, preview: URL.createObjectURL(thumb.payload) }];
    }),
  );
  return { ok: true, options: options.flat() };
}

export const releaseCovers = (options: CoverOption[]) =>
  options.forEach(({ preview }) => URL.revokeObjectURL(preview));

export async function downloadCover(option: CoverOption): Promise<CoverResult> {
  const image = await fetchImage(option.image);
  if ("error" in image) return { ok: false, error: image.error };
  try {
    return { ok: true, cover: await readImage(image.payload, COVER_LIMITS) };
  } catch {
    return { ok: false, error: messages.notAnImage };
  }
}
