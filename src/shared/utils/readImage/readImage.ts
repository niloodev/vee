import { MAX_IMAGE_BYTES, MAX_IMAGE_PIXELS } from "./readImage.constants";
import type { ImageArea, ImageLimits } from "./readImage.types";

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

/** Draws a piece of a decoded image and returns it as a reduced WebP data URL. */
export function encodeImage(
  source: CanvasImageSource,
  area: ImageArea,
  limits: ImageLimits,
) {
  const { width, height } = fitWithin(area.width, area.height, limits);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.imageSmoothingQuality = "high";
  context.drawImage(
    source,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );
  return canvas.toDataURL("image/webp", QUALITY);
}

/** Decodes an image and returns it as a reduced WebP data URL. Throws when the file is not an image, or is too large to decode safely. */
export async function readImage(file: Blob, limits: ImageLimits) {
  if (file.size > MAX_IMAGE_BYTES)
    throw new Error("The image file is too large");
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    if (width * height > MAX_IMAGE_PIXELS)
      throw new Error("The image has too many pixels");
    return encodeImage(bitmap, { x: 0, y: 0, width, height }, limits);
  } finally {
    bitmap.close();
  }
}

/** Same as readImage, for an image that is already a data URL. */
export async function readDataUrl(source: string, limits: ImageLimits) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  return encodeImage(image, { x: 0, y: 0, width, height }, limits);
}
