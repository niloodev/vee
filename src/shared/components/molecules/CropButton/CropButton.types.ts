import type { ImageLimits } from "@/shared/utils";

export interface CropButtonProps {
  /** Full accessible name, like "Crop cover". */
  label: string;
  image: string;
  limits: ImageLimits;
  onCrop: (dataUrl: string) => void;
}
