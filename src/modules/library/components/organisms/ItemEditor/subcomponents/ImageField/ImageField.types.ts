import type { ReactNode } from "react";

import type { ImageLimits } from "@/shared/utils";

export interface ImageFieldProps {
  label: string;
  shape: "cover" | "icon";
  image: string;
  limits: ImageLimits;
  onChange: (image: string) => void;
  children?: ReactNode;
}
