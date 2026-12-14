import type { ImageLimits } from "./readImage.types";

export const COVER_LIMITS: ImageLimits = { maxWidth: 480, maxHeight: 720 };
/** The lying down cover of the featured cards, about 2:1. */
export const BANNER_LIMITS: ImageLimits = { maxWidth: 960, maxHeight: 480 };
export const ICON_LIMITS: ImageLimits = { maxWidth: 128, maxHeight: 128 };
export const AVATAR_LIMITS: ImageLimits = { maxWidth: 256, maxHeight: 256 };

/** Largest file read, in bytes. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
/** The file limit as people read it. */
export const MAX_IMAGE_SIZE_LABEL = `${MAX_IMAGE_BYTES / 1024 / 1024} MB`;
/** Largest image decoded, in pixels: a small file can still unfold into a huge bitmap. */
export const MAX_IMAGE_PIXELS = 50_000_000;
/** The image types Vee reads and keeps. */
export const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;
