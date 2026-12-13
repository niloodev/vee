import type { CSSProperties } from "react";

const PLAIN = "border-border-default hover:border-border-strong";
const COLORED =
  "border-[color-mix(in_srgb,var(--item-color)_45%,var(--border-default))]";

interface ItemBorderOptions {
  /** Classes used when the item has no color. */
  plain?: string;
  /** For places that are not clickable: the border does not react to the pointer. */
  isStill?: boolean;
}

/** Border of an item: subtle in its own color, when it has one, and full on hover. */
export const itemBorder = (
  color?: string,
  { plain = PLAIN, isStill = false }: ItemBorderOptions = {},
) => ({
  className: !color
    ? plain
    : isStill
      ? COLORED
      : `${COLORED} hover:border-[var(--item-color)]`,
  style: { "--item-color": color } as CSSProperties,
});
