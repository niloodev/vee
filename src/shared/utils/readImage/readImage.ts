import type { ImageLimits } from "./readImage.types";

const QUALITY = 0.85;

export const fitWithin = (
  width: number,
  height: number,
  { maxWidth, maxHeight }: ImageLimits,
) => {
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

/** Decodes an image and returns it as a reduced WebP data URL. Throws when the file is not an image. */
export async function readImage(file: Blob, limits: ImageLimits) {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, limits);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL("image/webp", QUALITY);
  } finally {
    bitmap.close();
  }
}
