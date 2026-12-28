type Color = string | null;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const threshold = (x: number, y: number) =>
  (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** A small drawing board: every shape lands on whole pixels, and every shade is dithered. */
export class Pixels {
  readonly data: string[];

  constructor(
    readonly w: number,
    readonly h: number,
    ground = "#07080a",
  ) {
    this.data = Array(w * h).fill(ground);
  }

  set(x: number, y: number, color: Color) {
    if (!color || x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.data[Math.floor(y) * this.w + Math.floor(x)] = color;
  }

  fill(paint: (x: number, y: number) => Color) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) this.set(x, y, paint(x, y));
    return this;
  }

  rect(x0: number, y0: number, w: number, h: number, color: string) {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) this.set(x, y, color);
    return this;
  }

  sky(colors: string[], from = 0, to = this.h) {
    return this.fill((x, y) =>
      y < from || y >= to
        ? null
        : shade(colors, (y - from) / (to - from), x, y),
    );
  }

  ball(
    cx: number,
    cy: number,
    r: number,
    colors: string[],
    lx = -0.5,
    ly = -0.6,
  ) {
    return this.fill((x, y) => {
      const dx = (x + 0.5 - cx) / r;
      const dy = (y + 0.5 - cy) / r;
      if (dx * dx + dy * dy > 1) return null;
      return shade(colors, Math.hypot(dx - lx, dy - ly) / 1.75, x, y);
    });
  }

  /** Everything under a line, such as a hill or a wave. */
  ground(line: (x: number) => number, colors: string[], depth = 24) {
    return this.fill((x, y) =>
      y < line(x) ? null : shade(colors, (y - line(x)) / depth, x, y),
    );
  }

  stars(count: number, seed: number, maxY = this.h, color = "#cfd8e6") {
    let n = seed;
    const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++)
      this.set(
        next() * this.w,
        next() * maxY,
        next() > 0.6 ? color : "#6c7686",
      );
    return this;
  }

  /** Darker copy, for a picture that sits under text. */
  dim(level: number) {
    const copy = new Pixels(this.w, this.h);
    this.data.forEach((color, at) => {
      const parts = [1, 3, 5].map((from) =>
        Math.round(parseInt(color.slice(from, from + 2), 16) * level),
      );
      copy.data[at] =
        "#" + parts.map((part) => part.toString(16).padStart(2, "0")).join("");
    });
    return copy;
  }

  canvas() {
    const canvas = document.createElement("canvas");
    canvas.width = this.w;
    canvas.height = this.h;
    const context = canvas.getContext("2d")!;
    this.data.forEach((color, index) => {
      context.fillStyle = color;
      context.fillRect(index % this.w, Math.floor(index / this.w), 1, 1);
    });
    return canvas;
  }
}

export function shade(colors: string[], at: number, x: number, y: number) {
  const place = Math.min(0.9999, Math.max(0, at)) * (colors.length - 1);
  const index = Math.floor(place);
  return colors[place - index > threshold(x, y) ? index + 1 : index];
}
