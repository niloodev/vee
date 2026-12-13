import type { ImageLimits } from "@/shared/utils";

export interface ImageUploadProps {
  label: string;
  /** Shorter visible text, when the place already says what is uploaded. */
  text?: string;
  limits: ImageLimits;
  onUpload: (dataUrl: string) => void;
}
