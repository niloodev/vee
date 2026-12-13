import type { CSSProperties } from "react";

const PLAIN = "border-border-default hover:border-border-strong";
const COLORED =
  "border-[color-mix(in_srgb,var(--item-color)_45%,var(--border-default))] hover:border-[var(--item-color)]";

/** Border of an item: subtle in its own color, when it has one, and full on hover. */
export const itemBorder = (color?: string, plain = PLAIN) => ({
  className: color ? COLORED : plain,
  style: { "--item-color": color } as CSSProperties,
});
