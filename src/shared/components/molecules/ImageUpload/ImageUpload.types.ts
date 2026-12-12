import type { ImageLimits } from "@/shared/utils";

export interface ImageUploadProps {
  label: string;
  limits: ImageLimits;
  onUpload: (dataUrl: string) => void;
}
