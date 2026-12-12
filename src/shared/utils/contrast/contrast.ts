const DARK = "#07080a";
const LIGHT = "#ffffff";

const luminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** WCAG contrast between two #rrggbb colors, from 1 to 21. */
export const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/** The most readable text color over a background. */
export const textOn = (background: string) =>
  contrast(DARK, background) >= contrast(LIGHT, background) ? DARK : LIGHT;
