import {
  checkKey,
  fetchImage,
  openImageSearch,
  openKeyPage,
  searchCovers,
} from "@/core/controllers/covers";
import { COVER_SOURCES } from "@/core/models/covers";
import type {
  CoverKeys,
  CoverKind,
  CoverQuery,
  CoverShape,
  CoverSourceId,
  CoverSourceInfo,
  KeyedSource,
} from "@/core/models/covers";
import type { IItem } from "@/core/models/items";
import {
  BANNER_LIMITS,
  COVER_LIMITS,
  ICON_LIMITS,
  readImage,
} from "@/shared/utils";
import type { Message } from "@/shared/i18n";
import type { ImageLimits } from "@/shared/utils";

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

const SEARCH_WORDS: Record<CoverKind, Record<CoverShape, string>> = {
  film: { cover: "movie poster", banner: "movie backdrop", icon: "icon" },
  series: {
    cover: "tv series poster",
    banner: "tv series backdrop",
    icon: "icon",
  },
  game: { cover: "game cover art", banner: "game banner", icon: "game icon" },
  other: { cover: "cover", banner: "banner", icon: "icon" },
};

export const IMAGE_LIMITS: Record<CoverShape, ImageLimits> = {
  cover: COVER_LIMITS,
  banner: BANNER_LIMITS,
  icon: ICON_LIMITS,
};

/** Podcasts and video series have no source, only the search in the browser. */
export const coverKindOf = (item: IItem): CoverKind =>
  KIND_OF_TYPE[item.domain === "media" ? item.type : item.gameType] ?? "other";

/** Splits the sources for an image into the ones ready to search and the ones waiting for a key. */
export const sourcesFor = (
  kind: CoverKind,
  shape: CoverShape,
  keys: CoverKeys,
) => {
  const entries = Object.entries(COVER_SOURCES) as [
    CoverSourceId,
    CoverSourceInfo,
  ][];
  const offered = entries.filter(([, source]) =>
    source.offers[kind]?.includes(shape),
  );
  const isReady = ({ key }: CoverSourceInfo) => !key || keys[key] !== "";
  return {
    ready: offered.filter(([, source]) => isReady(source)).map(([id]) => id),
    waiting: offered.filter(([, source]) => !isReady(source)).map(([id]) => id),
  };
};

/** Searches covers and loads their thumbnails as object URLs. Call releaseCovers when they leave the screen. */
export async function findCovers(query: CoverQuery): Promise<FindCoversResult> {
  const found = await searchCovers(query);
  if ("error" in found) return { ok: false, error: found.error };

  const options = await Promise.all(
    found.payload.candidates.map(async (candidate): Promise<CoverOption[]> => {
      const thumb = await fetchImage(candidate.thumb);
      return "error" in thumb
        ? []
        : [{ ...candidate, preview: URL.createObjectURL(thumb.payload) }];
    }),
  );
  return { ok: true, options: options.flat(), warning: found.payload.warning };
}

export const releaseCovers = (options: CoverOption[]) =>
  options.forEach(({ preview }) => URL.revokeObjectURL(preview));

/** Downloads the large image, or the thumbnail when the source has no large one. */
export async function downloadCover(
  option: CoverOption,
  shape: CoverShape,
): Promise<CoverResult> {
  const large = await fetchImage(option.image);
  const image = "error" in large ? await fetchImage(option.thumb) : large;
  if ("error" in image) return { ok: false, error: image.error };
  try {
    return {
      ok: true,
      cover: await readImage(image.payload, IMAGE_LIMITS[shape]),
    };
  } catch {
    return { ok: false, error: messages.notAnImage };
  }
}

/** Opens an image search in the browser of the person. Nothing is read back from it. */
export const browseImages = (
  title: string,
  kind: CoverKind,
  shape: CoverShape,
) => openImageSearch(`${title} ${SEARCH_WORDS[kind][shape]}`);

/** What is wrong with a key of the person, or null when it works. */
export async function checkCoverKey(
  source: KeyedSource,
  key: string,
): Promise<Message | null> {
  const result = await checkKey(source, key);
  return "error" in result ? result.error : null;
}

export async function openCoverKeyPage(
  source: KeyedSource,
): Promise<Message | null> {
  const result = await openKeyPage(source);
  return "error" in result ? result.error : null;
}
