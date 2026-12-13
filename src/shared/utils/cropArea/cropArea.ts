import type { CropView, ImageArea, ImageSize } from "./cropArea.types";

export const MAX_ZOOM = 4;
export const CENTERED_VIEW: CropView = { zoom: 1, x: 0.5, y: 0.5 };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Largest piece with the proportion of the frame, reduced by the zoom and kept inside the image. */
export const cropArea = (
  size: ImageSize,
  aspect: number,
  view: CropView,
): ImageArea => {
  const width = Math.min(size.width, size.height * aspect) / view.zoom;
  const height = width / aspect;
  return {
    width,
    height,
    x: clamp(view.x * size.width - width / 2, 0, size.width - width),
    y: clamp(view.y * size.height - height / 2, 0, size.height - height),
  };
};

/** Moves the frame over the image. The distances are fractions of the frame. */
export const moveView = (
  size: ImageSize,
  aspect: number,
  view: CropView,
  right: number,
  down: number,
): CropView => {
  const area = cropArea(size, aspect, view);
  const moved = cropArea(size, aspect, {
    ...view,
    x: (area.x + area.width * (right + 0.5)) / size.width,
    y: (area.y + area.height * (down + 0.5)) / size.height,
  });
  return {
    ...view,
    x: (moved.x + moved.width / 2) / size.width,
    y: (moved.y + moved.height / 2) / size.height,
  };
};

export const zoomView = (view: CropView, zoom: number): CropView => ({
  ...view,
  zoom: clamp(zoom, 1, MAX_ZOOM),
});
