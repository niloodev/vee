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

/** The largest square in the middle of an image, or the whole of it with room around when nothing can be cut. */
export const squareOf = (
  width: number,
  height: number,
  canCut: boolean,
): ImageArea => {
  const side = canCut ? Math.min(width, height) : Math.max(width, height);
  return {
    x: (width - side) / 2,
    y: (height - side) / 2,
    width: side,
    height: side,
  };
};

/** Draws an image as a square PNG in each size, and returns only the base64 of each. */
export async function drawSquares(
  source: string,
  sizes: number[],
  canCut: boolean,
) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const area = squareOf(image.naturalWidth, image.naturalHeight, canCut);
  return sizes.map((size) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    context.imageSmoothingQuality = "high";
    const { x, y, width, height } = area;
    context.drawImage(image, x, y, width, height, 0, 0, size, size);
    return canvas.toDataURL("image/png").split(",")[1];
  });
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
