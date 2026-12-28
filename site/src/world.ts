import { PLAY_MARK_LIDS, PLAY_MARK_PIXELS } from "./playmark";
import { Pixels, threshold } from "./pixels";

export const W = 192;
export const H = 108;
export type Source = "pc" | "tv" | "phone";
export type Show = "off" | "game" | "vee" | "series" | "credits";
export interface Mood {
  lights: Record<Source, number>;
  pc: Show;
  tv: Show;
  hour: number;
  frog: "pc" | "tv" | "mid";
  asleep: boolean;
}

/** Where each thing is in the room, for the camera and for the pointer. */
export const THINGS_AT = {
  pc: { x: 46, y: 40, w: 32, h: 28 },
  tv: { x: 110, y: 38, w: 42, h: 46 },
  shelf: { x: 3, y: 20, w: 27, h: 66 },
  arcade: { x: 163, y: 28, w: 25, h: 62 },
};
export const PC_SCREEN = { x: 50, y: 44, w: 23, h: 14 };
const TV_SCREEN = { x: 114, y: 42, w: 34, h: 21 };
const GLASS = { x: 82, y: 17, w: 28, h: 30 };
const SPOTS = { pc: [66, 75], tv: [101, 76], mid: [84, 79] } as const;
const LIGHTS: Record<
  Source,
  { x: number; y: number; reach: number; color: number[] }
> = {
  pc: { x: 61, y: 52, reach: 74, color: [77, 139, 255] },
  tv: { x: 131, y: 54, reach: 84, color: [78, 233, 138] },
  phone: { x: 103, y: 88, reach: 40, color: [245, 196, 81] },
};
const VEE_LIGHT = [78, 233, 138];

/** Scattered but always the same, so stars and city lights do not line up. */
const scatter = (x: number, y: number) => {
  const wave = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return wave - Math.floor(wave);
};
const parsed = new Map<string, number[]>();
const rgb = (hex: string) => {
  let color = parsed.get(hex);
  if (!color)
    parsed.set(
      hex,
      (color = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))),
    );
  return color;
};
const FROG: Record<string, string> = {
  "var(--frog-accent)": "#4ee98a",
  "var(--frog-accent-bright)": "#8bf2b4",
  "var(--frog-accent-dim)": "#308f55",
  "var(--frog-black)": "#07080a",
};

function furniture() {
  const p = new Pixels(W, H, "#171b26");
  p.fill((x, y) => (y < 80 && x % 16 === 0 && y % 2 ? "#1a1f2b" : null));
  p.fill((x, y) =>
    y > 79 ? ((x + y * 2) % 22 === 0 ? "#171117" : "#241c22") : null,
  );
  p.rect(0, 78, W, 2, "#2f3540");
  p.rect(80, 15, 32, 34, "#3f4754").rect(78, 49, 36, 2, "#525b6a");

  p.rect(39, 24, 15, 19, "#3a414d")
    .rect(40, 25, 13, 17, "#2b1a38")
    .ball(46.5, 31, 4, ["#e16bd0", "#7a2470"]);
  p.rect(42, 37, 9, 1, "#e16bd0").rect(43, 39, 7, 1, "#8a4a86");

  p.rect(122, 18, 30, 2, "#4a3840");
  [
    ["#c2453d", 9],
    ["#4d8bff", 7],
    ["#f5c451", 10],
    ["#5cc8e8", 8],
    ["#8791a1", 9],
    ["#e16bd0", 6],
    ["#4ee98a", 8],
  ].forEach(([color, tall], i) =>
    p.rect(
      124 + i * 3,
      18 - (tall as number),
      2,
      tall as number,
      color as string,
    ),
  );
  p.rect(147, 13, 3, 5, "#a86a3c")
    .rect(145, 9, 3, 4, "#2f8a5a")
    .rect(149, 8, 3, 5, "#3aa56a");

  p.rect(3, 20, 27, 66, "#4a342e").rect(5, 22, 23, 62, "#1d1518");
  const spines = [
    "#c2453d",
    "#4d8bff",
    "#f5c451",
    "#4ee98a",
    "#e16bd0",
    "#5cc8e8",
    "#8791a1",
    "#ff8a3c",
  ];
  for (let row = 0; row < 4; row++) {
    const floor = 36 + row * 15;
    p.rect(5, floor, 23, 2, "#4a342e");
    for (let x = 6, i = row * 3; x < 27; i++) {
      const wide = 2 + ((i * 7) % 2);
      const tall = 8 + ((i * 5) % 4);
      if (x + wide < 28 && (i * 11 + row) % 7)
        p.rect(x, floor - tall, wide, tall, spines[(i * 3 + row) % 8]).rect(
          x,
          floor - tall + 2,
          wide,
          1,
          "#e8ecf1",
        );
      x += wide + 1;
    }
  }

  p.rect(38, 64, 46, 3, "#6a4b41")
    .rect(40, 67, 3, 21, "#4a342e")
    .rect(79, 67, 3, 21, "#4a342e");
  p.rect(48, 42, 27, 18, "#333a46")
    .rect(50, 44, 23, 14, "#0c0e12")
    .rect(59, 60, 5, 3, "#333a46")
    .rect(55, 63, 13, 1, "#4a5260");
  p.rect(70, 69, 8, 17, "#1f242e").rect(77, 62, 4, 2, "#9aa4b2");
  p.rect(40, 60, 4, 4, "#e8ecf1").rect(44, 61, 1, 2, "#e8ecf1");

  p.rect(110, 68, 42, 3, "#6a4b41")
    .rect(112, 71, 38, 13, "#573d36")
    .rect(130, 71, 1, 13, "#3a2823")
    .rect(114, 84, 3, 3, "#3a2823")
    .rect(145, 84, 3, 3, "#3a2823");
  p.rect(112, 40, 38, 25, "#333a46")
    .rect(114, 42, 34, 21, "#0c0e12")
    .rect(126, 65, 10, 3, "#333a46");
  p.rect(126, 77, 3, 1, "#9aa4b2").rect(132, 77, 3, 1, "#9aa4b2");

  p.rect(164, 28, 23, 62, "#3a2458")
    .rect(164, 28, 2, 62, "#5a3a86")
    .rect(185, 28, 2, 62, "#2a1a40");
  p.rect(166, 30, 19, 8, "#0c0e12")
    .rect(167, 41, 17, 16, "#0c0e12")
    .rect(164, 59, 23, 6, "#54367c")
    .rect(169, 57, 1, 4, "#e8ecf1")
    .rect(168, 56, 3, 2, "#ff6b6b")
    .rect(176, 60, 2, 2, "#f5c451")
    .rect(180, 60, 2, 2, "#4d8bff");
  p.rect(172, 72, 7, 9, "#24163a").rect(175, 74, 1, 4, "#ff8a3c");

  p.fill((x, y) =>
    ((x - 98) / 52) ** 2 + ((y - 97) / 9) ** 2 < 1
      ? (x + y) % 4
        ? "#40284a"
        : "#543658"
      : null,
  );
  for (const [key, color, light] of [
    ["pc", "#7a4632", "#96583c"],
    ["tv", "#2f5a6a", "#417a8c"],
    ["mid", "#7a6432", "#9c8040"],
  ] as const) {
    const [fx, fy] = SPOTS[key];
    p.fill((x, y) =>
      ((x - fx - 9) / 13) ** 2 + ((y - fy - 17) / 4.5) ** 2 < 1 ? color : null,
    );
    p.fill((x, y) =>
      ((x - fx - 9) / 11) ** 2 + ((y - fy - 16) / 3) ** 2 < 1 ? light : null,
    );
  }
  return p;
}

/** The Vee, tiny, for when the camera goes into the monitor. */
/** The demo window in blocks, at the same places, so the picture can turn into the real one. */
export function drawTinyVee() {
  const p = new Pixels(184, 112, "#0c0e12");
  p.rect(0, 0, 184, 6, "#1b1f27")
    .rect(4, 2, 2, 2, "#ff6b6b")
    .rect(8, 2, 2, 2, "#f5c451")
    .rect(12, 2, 2, 2, "#4ee98a")
    .rect(0, 6, 34, 106, "#14171d")
    .rect(34, 6, 1, 106, "#2a3039")
    .rect(2, 8, 30, 6, "#090b0f")
    .rect(3, 9, 14, 4, "#1c5a36")
    .rect(2, 16, 30, 6, "#4ee98a");
  for (const y of [24, 30, 35]) p.rect(7, y, 16, 1, "#6c7686");
  p.rect(39, 11, 30, 4, "#e8ecf1").rect(39, 18, 23, 1, "#6c7686");
  for (const x of [39, 75, 110, 145])
    p.rect(x, 24, 34, 14, "#1b1f27")
      .rect(x + 3, 27, 18, 1, "#6c7686")
      .rect(x + 3, 32, 6, 4, "#e8ecf1");
  p.rect(43, 42, 35, 3, "#e8ecf1").rect(80, 44, 99, 1, "#2a3039");
  [39, 86, 134].forEach((x, i) => {
    p.rect(x, 50, 45, 28, ["#4c1d1c", "#1c5a4c", "#5a1a55"][i])
      .rect(x + 3, 54, 18, 1, "#4ee98a")
      .rect(x + 3, i < 2 ? 65 : 72, 18, 3, "#e8ecf1");
    if (i < 2)
      p.rect(x + 3, 74, 39, 1, "#07080a").rect(
        x + 3,
        74,
        14 + i * 4,
        1,
        "#4ee98a",
      );
  });
  p.rect(43, 82, 28, 3, "#e8ecf1").rect(73, 84, 100, 1, "#2a3039");
  ["#e88a45", "#a9d6c4", "#e16bd0", "#f0a04b", "#5d7045", "#4b2a78"].forEach(
    (color, i) => p.rect(39 + Math.round(i * 23.6), 89, 22, 23, color),
  );
  return p;
}

/** The same picture in the few pixels of the monitor, so one turns into the other. */
function shrink(picture: Pixels, times: number) {
  const small = new Pixels(picture.w / times, picture.h / times);
  return small.fill((x, y) => {
    const sum = [0, 0, 0];
    for (let at = 0; at < times * times; at++) {
      const color = rgb(
        picture.data[
          (y * times + Math.floor(at / times)) * picture.w +
            x * times +
            (at % times)
        ],
      );
      color.forEach((part, i) => (sum[i] += part));
    }
    return (
      "#" +
      sum
        .map((part) =>
          Math.round(part / (times * times))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  });
}

export class World {
  readonly canvas = document.createElement("canvas");
  private readonly context: CanvasRenderingContext2D;
  private readonly image: ImageData;
  private readonly base = new Uint8Array(W * H * 3);
  private readonly albedo = new Uint8Array(W * H * 3);
  private readonly masks = {} as Record<Source, Float32Array>;
  private readonly level: Record<Source, number> = { pc: 0, tv: 0, phone: 0 };
  private spot: readonly number[] = SPOTS.mid;
  private from: readonly number[] = SPOTS.mid;
  private jumpedAt = -9;
  private last = 0;
  private blue = 1;
  private readonly vee = shrink(drawTinyVee(), 8);
  private ground: readonly number[] = SPOTS.mid;

  constructor() {
    this.canvas.width = W;
    this.canvas.height = H;
    this.context = this.canvas.getContext("2d")!;
    this.image = this.context.createImageData(W, H);
    furniture().data.forEach((color, at) => this.base.set(rgb(color), at * 3));
    for (const source of Object.keys(LIGHTS) as Source[]) {
      const { x: cx, y: cy, reach } = LIGHTS[source];
      this.masks[source] = Float32Array.from({ length: W * H }, (_, at) => {
        const x = at % W;
        const y = Math.floor(at / W);
        const near = Math.max(
          0,
          1 - Math.hypot(x - cx, (y - cy) * 1.15) / reach,
        );
        return Math.floor(near * 6 + threshold(x, y)) / 6;
      });
    }
  }

  private put(
    target: "albedo" | "screen",
    x: number,
    y: number,
    color: string,
  ) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const [r, g, b] = rgb(color);
    const at = y * W + x;
    if (target === "albedo") this.albedo.set([r, g, b], at * 3);
    else this.image.data.set([r, g, b, 255], at * 4);
  }

  /** `time` in seconds. `still` jumps to the end of every movement. */
  draw(mood: Mood, time: number, still: boolean) {
    const passed = Math.min(0.2, time - this.last);
    this.last = time;
    const ease = still ? 1 : 1 - Math.exp(-passed * 7);
    for (const source of Object.keys(this.level) as Source[])
      this.level[source] += (mood.lights[source] - this.level[source]) * ease;
    this.blue += ((mood.pc === "vee" ? 0 : 1) - this.blue) * ease;

    const goal = SPOTS[mood.frog];
    if (goal !== this.spot) {
      this.from = this.ground;
      this.spot = goal;
      this.jumpedAt = time;
    }
    const jump = still ? 1 : Math.min(1, (time - this.jumpedAt) / 0.85);
    const hop = Math.abs(Math.sin(jump * Math.PI * 3)) * 9 * (jump < 1 ? 1 : 0);
    const isSleeping = mood.asleep && jump === 1;
    this.ground = [0, 1].map(
      (axis) => this.from[axis] + (this.spot[axis] - this.from[axis]) * jump,
    );
    const fx = Math.round(this.ground[0]);
    const fy = Math.round(this.ground[1] - hop);

    this.albedo.set(this.base);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++)
        this.put("albedo", fx + 5 + x, fy + 6 + y, "#0f3a24");
    for (const { x, y, fill } of PLAY_MARK_PIXELS)
      this.put("albedo", fx + x, fy + y, FROG[fill] ?? fill);
    if (isSleeping || (!still && time % 4.2 < 0.16)) {
      for (const [x, y] of PLAY_MARK_LIDS)
        this.put("albedo", fx + x, fy + y, "#4ee98a");
      for (const eye of [3, 10])
        for (let x = 0; x < 3; x++)
          this.put("albedo", fx + eye + x, fy + 3, "#1c5a36");
    }
    if (mood.lights.phone)
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 5; x++)
          this.put("albedo", fx + 16 + x, fy + 8 + y, "#3a414d");

    const ambient = mood.asleep ? 0.46 : 0.56;
    const flicker = still
      ? 1
      : 0.94 + 0.06 * Math.sin(time * 9) * Math.sin(time * 5.3);
    const pc = this.level.pc;
    const tv = this.level.tv * flicker;
    const phone = this.level.phone;
    const pcColor = LIGHTS.pc.color.map(
      (part, i) => part * this.blue + VEE_LIGHT[i] * (1 - this.blue),
    );
    const out = this.image.data;
    for (let at = 0; at < W * H; at++) {
      const a = this.masks.pc[at] * pc;
      const b = this.masks.tv[at] * tv;
      const c = this.masks.phone[at] * phone;
      const shine = ambient + (a + b + c) * 0.85;
      for (let i = 0; i < 3; i++)
        out[at * 4 + i] =
          this.albedo[at * 3 + i] * shine +
          (pcColor[i] * a +
            LIGHTS.tv.color[i] * b +
            LIGHTS.phone.color[i] * c) *
            0.2;
      out[at * 4 + 3] = 255;
    }

    this.window(mood.hour, time, still);
    this.pc(mood.pc, still ? 2 : time);
    this.tv(mood.tv, still ? 2 : time);
    this.arcade(still ? 0 : time);
    if (mood.lights.phone)
      for (let y = 0; y < 6; y++)
        for (let x = 0; x < 3; x++)
          this.put(
            "screen",
            fx + 17 + x,
            fy + 9 + y,
            y < 3 ? "#ffd98a" : "#fff6d8",
          );
    this.put("screen", 73, 73, pc > 0.3 ? "#4d8bff" : "#3a414d");
    if (isSleeping) this.sleep(fx, fy, still ? 1 : time);
    this.context.putImageData(this.image, 0, 0);
  }

  private window(hour: number, time: number, still: boolean) {
    const mx = GLASS.x + 4 + hour * 20;
    const my = GLASS.y + 22 - Math.sin(hour * Math.PI * 0.7) * 16;
    for (let y = 0; y < GLASS.h; y++)
      for (let x = 0; x < GLASS.w; x++) {
        const wx = GLASS.x + x;
        const wy = GLASS.y + y;
        const dusk = (y / GLASS.h) * (1 - hour) > threshold(wx, wy) * 0.9 + 0.1;
        let color = dusk
          ? "#3a2a5c"
          : y + hour * 18 > 22 + threshold(wx, wy) * 12
            ? "#101a3c"
            : "#0c1430";
        const star = scatter(x, y);
        if (star < 0.016 && !dusk)
          color =
            !still && Math.sin(time * 2 + x) > 0.7 ? "#ffffff" : "#8791a1";
        if (y > 24 - ((x * 7) % 5) - (x % 9 > 5 ? 3 : 0))
          color = scatter(x + 40, y) < 0.1 ? "#f5c451" : "#080c1c";
        const moon = Math.hypot(wx + 0.5 - mx, wy + 0.5 - my);
        if (moon < 4 && y < 21)
          color = moon + (wx - mx) * 0.4 < 3 ? "#fffbe8" : "#cfc8a0";
        if (x === 13 || x === 14 || y === 14) color = "#3f4754";
        this.put("screen", wx, wy, color);
      }
  }

  private pc(show: Show, time: number) {
    if (show === "off" || this.level.pc < 0.12) return;
    for (let y = 0; y < PC_SCREEN.h; y++)
      for (let x = 0; x < PC_SCREEN.w; x++) {
        let color: string;
        if (show === "vee") color = this.vee.data[y * PC_SCREEN.w + x];
        else {
          const ridge = 4 + Math.abs(x - 12) * 0.8 + ((x * 5) % 3) * 0.5;
          color =
            y > ridge ? (y < ridge + 2.5 ? "#ffffff" : "#5a86e0") : "#24409a";
          if (scatter(x, Math.floor(y - time * 5) % 64) < 0.035)
            color = "#ffffff";
          const climb = Math.floor(time * 2) % 12;
          if (
            x === 3 + Math.floor(climb * 0.8) &&
            Math.abs(y - (13 - climb)) < 1
          )
            color = "#ff6b6b";
        }
        this.put("screen", PC_SCREEN.x + x, PC_SCREEN.y + y, color);
      }
  }

  private tv(show: Show, time: number) {
    if (show === "off" || this.level.tv < 0.12) return;
    for (let y = 0; y < TV_SCREEN.h; y++)
      for (let x = 0; x < TV_SCREEN.w; x++) {
        let color = "#0b2a1c";
        if (show === "credits") {
          const row = Math.floor(y + time * 4);
          if (row % 4 === 0 && Math.abs(x - 17) < 4 + ((row * 7) % 8))
            color = "#d6ffe6";
        } else {
          if (scatter((x + Math.floor(time * 3)) % 128, y) < 0.02)
            color = "#eafff3";
          const planet = Math.hypot(x - 25, (y - 21) * 1.05);
          if (planet < 13)
            color =
              ["#c8ffdf", "#4ee98a", "#2a9a5c", "#12553a"][
                Math.min(
                  3,
                  Math.floor(
                    (planet + (x - 25) * 0.5 + threshold(x, y) * 4) / 4.5 + 0.6,
                  ),
                )
              ] ?? "#c8ffdf";
          const ship = 4 + Math.sin(time * 0.8) * 2;
          if (
            Math.abs(y - 7 - Math.sin(time) * 0.8) < 1 &&
            x > ship &&
            x < ship + 9
          )
            color = "#eafff3";
          if (y === 7 && x <= ship && x > ship - 3 - (time % 0.3) * 6)
            color = "#5cc8e8";
          if (y === 19)
            color = x > 2 && x < 32 ? (x < 17 ? "#4ee98a" : "#1f5a3a") : color;
        }
        this.put("screen", TV_SCREEN.x + x, TV_SCREEN.y + y, color);
      }
  }

  private arcade(time: number) {
    const glyph = [
      "1.1.111.111",
      "1.1.1...1..",
      "1.1.11..11.",
      "1.1.1...1..",
      ".1..111.111",
    ];
    glyph.forEach((row, y) =>
      [...row].forEach(
        (bit, x) =>
          bit === "1" &&
          this.put(
            "screen",
            170 + x,
            32 + y,
            Math.floor(time * 1.4 + x / 4) % 5 ? "#e16bd0" : "#ffc8f6",
          ),
      ),
    );
    for (let y = 0; y < 14; y++)
      for (let x = 0; x < 15; x++) {
        const alien =
          y > 1 && y < 8 && (x + Math.floor(time * 2)) % 5 < 3 && y % 3 !== 1;
        const shot = x === 7 && (y + Math.floor(time * 8)) % 7 === 0;
        this.put(
          "screen",
          168 + x,
          42 + y,
          alien
            ? "#7a4ab0"
            : shot
              ? "#f5c451"
              : y === 12 && Math.abs(x - 7) < 2
                ? "#4ee98a"
                : "#120c1e",
        );
      }
  }

  private sleep(fx: number, fy: number, time: number) {
    for (let i = 0; i < 3; i++) {
      const life = (time * 0.35 + i / 3) % 1;
      const size = 3 + Math.floor(life * 3);
      const x = fx + 16 + life * 9 + Math.sin(life * 7) * 1.5;
      const y = fy - life * 20;
      const color = life > 0.8 ? "#4a5260" : "#9aa4b2";
      for (let s = 0; s <= size; s++) {
        this.put("screen", x + s, y, color);
        this.put("screen", x + s, y + size, color);
        this.put("screen", x + size - s, y + s, color);
      }
    }
  }
}
