import type { ImageLimits } from "@/shared/utils";

export interface ImageCropperProps {
  /** Object URL or data URL of the image. */
  source: string;
  /** Size of the result. Its proportion is the one of the frame. */
  limits: ImageLimits;
  onCrop: (dataUrl: string) => void;
  onClose: () => void;
}
