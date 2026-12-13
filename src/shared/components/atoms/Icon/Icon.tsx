import { ICONS } from "./Icon.constants";
import type { IconProps } from "./Icon.types";

export function Icon({ name, size = 16, className, style }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph size={size} className={className} style={style} aria-hidden />;
}
