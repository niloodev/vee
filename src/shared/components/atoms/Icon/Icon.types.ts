import type { ComponentType, CSSProperties } from "react";

import type { ICONS } from "./Icon.constants";

export interface IconGlyphProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export type IconGlyph = ComponentType<IconGlyphProps>;

export type IconName = keyof typeof ICONS;

export interface IconProps extends IconGlyphProps {
  name: IconName;
}
