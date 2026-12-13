export interface ImageSize {
  width: number;
  height: number;
}

/** Piece of an image, in its own pixels. */
export interface ImageArea extends ImageSize {
  x: number;
  y: number;
}

/** What the frame shows: zoom from 1, and the center as a fraction of the image. */
export interface CropView {
  zoom: number;
  x: number;
  y: number;
}
