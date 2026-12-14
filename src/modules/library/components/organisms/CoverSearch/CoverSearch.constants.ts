import type { CoverShape } from "@/core/models/covers";

/** How a found image is shown, in the shape it will be cut to. */
export const THUMB_CLASSES: Record<CoverShape, string> = {
  cover: "aspect-[2/3] object-cover",
  banner: "aspect-[2/1] object-cover",
  icon: "aspect-square object-contain",
};

/** Wide images get fewer columns. */
export const GRID_CLASSES: Record<CoverShape, string> = {
  cover: "grid-cols-6",
  banner: "grid-cols-3",
  icon: "grid-cols-6",
};
