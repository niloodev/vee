import type { MenuEntry } from "@niloodev/frog-ui";
import type { ReactNode } from "react";

import type { ImageLimits } from "@/shared/utils";

export interface ImagePickerProps {
  label: string;
  hint?: string;
  /** The image as Vee keeps it: a `data:` URL, or `""` for none. */
  image: string;
  onChange: (image: string) => void;
  limits: ImageLimits;
  /** Width divided by height of the cut. */
  aspect: number;
  shape?: "square" | "circle";
  /** Keeps a small image, such as an avatar or an icon, at a small size. */
  isCompact?: boolean;
  /** One more way to get an image, such as a search, in the bar of the cropper. */
  actions?: ReactNode;
  /** The same ways, in the menu of a right click. */
  menuItems?: MenuEntry[];
}
