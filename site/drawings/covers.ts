import { Pixels, shade } from "../src/pixels";

const board = () => new Pixels(48, 64);
const wave =
  (base: number, size: number, step: number, shift = 0) =>
  (x: number) =>
    base + Math.sin((x + shift) / step) * size;

const expanse = () => {
  const p = board().stars(70, 11);
  p.ball(24, 62, 27, ["#ffcf8a", "#e88a45", "#a8482c", "#4c1d1c", "#120a10"]);
  p.rect(11, 25, 20, 4, "#9aa4b2").rect(14, 24, 13, 1, "#e8ecf1");
  p.rect(31, 26, 4, 2, "#6c7686").rect(17, 29, 9, 2, "#3a414d");
  p.rect(20, 21, 2, 3, "#6c7686")
    .rect(26, 26, 2, 1, "#5cc8e8")
    .rect(22, 26, 2, 1, "#5cc8e8");
  p.rect(5, 26, 6, 2, "#5cc8e8")
    .rect(8, 26, 3, 2, "#e8ffff")
    .rect(1, 26, 3, 1, "#2f6f8c");
  return p;
};

const severance = () => {
  const p = board().fill((x, y) => {
    const dx = (x - 23.5) / 24;
    const dy = (y - 31.5) / 32;
    const depth = Math.max(Math.abs(dx), Math.abs(dy));
    const wall = Math.abs(dx) > Math.abs(dy);
    if (wall)
      return shade(["#1d4a44", "#5d9c8c", "#a9d6c4", "#e2f5ea"], depth, x, y);
    if (dy < 0) return shade(["#163a36", "#7fb8a6", "#f2fff8"], depth, x, y);
    return shade(["#0b2320", "#1c5a4c", "#2f8a6c"], depth, x, y);
  });
  p.rect(19, 25, 10, 14, "#0b1f1d")
    .rect(20, 26, 8, 13, "#123330")
    .rect(26, 32, 1, 2, "#e8ecf1");
  p.rect(22, 31, 4, 3, "#0b1220")
    .rect(21, 34, 6, 5, "#0b1220")
    .rect(23, 34, 1, 3, "#e8ecf1");
  return p;
};

const darknet = () => {
  const p = board().sky(["#1a0718", "#3f1240", "#7a2470", "#2a0b2a"]);
  p.fill((x, y) => {
    const r = Math.hypot(x - 23.5, y - 27);
    return [15, 19, 23].some((ring) => Math.abs(r - ring) < 0.6) &&
      Math.abs(x - 23.5) > Math.abs(y - 27)
      ? "#e16bd0"
      : null;
  });
  p.rect(18, 17, 12, 20, "#d9deea").rect(19, 16, 10, 22, "#d9deea");
  p.fill((x, y) =>
    x > 18 && x < 29 && y > 17 && y < 30 && (x + y) % 2 ? "#6c7686" : null,
  );
  p.rect(18, 31, 12, 2, "#e16bd0").rect(27, 17, 2, 20, "#8791a1");
  p.rect(14, 30, 2, 9, "#e8ecf1")
    .rect(32, 30, 2, 9, "#e8ecf1")
    .rect(16, 39, 16, 2, "#e8ecf1");
  return p.rect(23, 41, 2, 7, "#e8ecf1").rect(17, 48, 14, 2, "#e8ecf1");
};

type Dunes = {
  sky: string[];
  sun: string[];
  far: string[];
  middle: string[];
  near: string[];
  at: [number, number, number];
};
const DAY: Dunes = {
  sky: ["#5b2a3c", "#b4543f", "#f0a04b", "#ffd98a"],
  sun: ["#fffbe0", "#ffe9a8", "#ffd070"],
  far: ["#e08a3c", "#a8522c", "#6a2c22"],
  middle: ["#c86a30", "#7a3322", "#3d1717"],
  near: ["#8a3c26", "#4a1b19", "#1f0c10"],
  at: [32, 20, 9],
};
const NIGHT: Dunes = {
  sky: ["#070a1c", "#121c46", "#2c3f86", "#6a7cc0"],
  sun: ["#ffffff", "#dfe6ff", "#a6b4e8"],
  far: ["#5a6ab0", "#2f3a78", "#1a2048"],
  middle: ["#3f4c90", "#232c60", "#10163a"],
  near: ["#232c60", "#10163a", "#070a1c"],
  at: [14, 14, 6],
};
const SPICE: Dunes = {
  sky: ["#2a0b2a", "#7a2470", "#e16bd0", "#ffc8a0"],
  sun: ["#fff2f8", "#ffc0e0", "#ff8ac0"],
  far: ["#c04a8a", "#7a2a6a", "#401640"],
  middle: ["#92306e", "#541c50", "#2a0e30"],
  near: ["#541c50", "#2a0e30", "#12061a"],
  at: [24, 24, 14],
};
const STORM: Dunes = {
  sky: ["#0c1f1c", "#1f4a40", "#5a8a68", "#cfd8a0"],
  sun: ["#f8ffe0", "#e0f0b0", "#b8d088"],
  far: ["#8a9a50", "#4a6038", "#263a28"],
  middle: ["#5f7440", "#33482e", "#18261c"],
  near: ["#33482e", "#18261c", "#0a120e"],
  at: [36, 30, 7],
};
const dune = (look: Dunes = DAY) => {
  const p = board().sky(look.sky, 0, 42);
  p.ball(...look.at, look.sun);
  p.ground(wave(35, 3, 9, 4), look.far, 20);
  p.ground((x) => 44 - x * 0.28 + Math.sin(x / 7) * 2, look.middle, 18);
  p.ground((x) => 44 + x * 0.22, look.near, 16);
  return p
    .rect(15, 34, 2, 6, "#1f0c10")
    .rect(14, 35, 4, 4, "#1f0c10")
    .rect(18, 32, 1, 9, "#1f0c10");
};

const reactor = () => {
  const p = board().sky(["#0c1512", "#24382c", "#5d7045", "#a7a35a"], 0, 50);
  p.fill((x, y) => {
    const r = Math.hypot(x - 21, y - 8);
    return y < 16 && r < 12
      ? shade(["#cfd8b0", "#7d8a63", "#3a4a38"], r / 12, x, y)
      : null;
  });
  for (let y = 14; y < 40; y++)
    p.rect(22, y, 5, 1, Math.floor(y / 4) % 2 ? "#e8ecf1" : "#c2453d");
  p.rect(26, 14, 1, 26, "#6b2a2a")
    .rect(6, 38, 36, 14, "#59616b")
    .rect(10, 33, 11, 6, "#737c88");
  p.rect(6, 38, 36, 1, "#9aa4b2");
  for (let x = 9; x < 40; x += 5)
    p.rect(x, 42, 3, 2, x === 24 ? "#ffcf5a" : "#1b1f27").rect(
      x,
      47,
      3,
      2,
      "#1b1f27",
    );
  return p.ground(wave(52, 1, 5), ["#1c2a1e", "#0c1410", "#07080a"], 12);
};

const cosmos = () =>
  board()
    .stars(40, 77)
    .fill((x, y) => {
      const dx = x - 23.5;
      const dy = (y - 31) * 1.7;
      const r = Math.hypot(dx, dy);
      const arm = Math.cos(2 * (Math.atan2(dy, dx) - Math.log(r + 1) * 2.1));
      const light =
        Math.exp(-r / 6) * 1.4 + Math.max(0, arm) * Math.exp(-r / 15) * 0.95;
      return light < 0.13
        ? null
        : shade(
            ["#150f2e", "#4b2a78", "#c05a9a", "#f5c451", "#fffbe0"],
            light,
            x,
            y,
          );
    });

const celeste = () => {
  const p = board()
    .sky(["#141433", "#33306b", "#7a4c9a", "#e07ba8"], 0, 56)
    .stars(30, 5, 26);
  p.ball(12, 13, 6, ["#ffffff", "#d9deff", "#a6aee6"]);
  const peak = (cx: number, top: number, slope: number) => (x: number) =>
    top + Math.abs(x - cx) * slope + ((x * 7) % 3);
  p.ground(peak(38, 28, 1.1), ["#5a4a90", "#3a2f6a"], 20);
  p.ground(peak(24, 15, 1.5), ["#4d8bff", "#2b4fa8", "#1c2c66", "#10183c"], 34);
  p.fill((x, y) => {
    const line = peak(24, 15, 1.5)(x);
    return y >= line && y < line + 7 - Math.abs(x - 24) * 0.35 + ((x * 5) % 4)
      ? "#eef4ff"
      : null;
  });
  return p.ground(wave(56, 2, 6), ["#dfe8ff", "#8fa2dc"], 10);
};

const hollow = () => {
  const p = board().fill((x, y) =>
    shade(
      ["#bfe6ff", "#4a86b8", "#1c3c66", "#0c1830", "#060a14"],
      Math.hypot(x - 24, y - 27) / 34,
      x,
      y,
    ),
  );
  p.fill((x, y) => {
    const roof =
      6 + ((x * 13) % 7) + (Math.abs(x - 24) > 14 ? 9 : 0) + ((x * 5) % 3);
    const floor = 53 - ((x * 11) % 5) - (Math.abs(x - 24) > 16 ? 8 : 0);
    return y < roof || y > floor ? "#05070d" : null;
  });
  p.rect(23, 26, 2, 25, "#05070d")
    .rect(20, 22, 8, 1, "#05070d")
    .rect(20, 32, 8, 1, "#05070d");
  p.rect(21, 23, 6, 9, "#fffbe0")
    .rect(22, 21, 4, 1, "#05070d")
    .rect(20, 23, 1, 9, "#05070d")
    .rect(27, 23, 1, 9, "#05070d");
  return p
    .rect(33, 45, 5, 6, "#05070d")
    .rect(32, 41, 2, 5, "#05070d")
    .rect(37, 41, 2, 5, "#05070d")
    .rect(18, 49, 12, 3, "#05070d");
};

const chrono = () => {
  const p = board().sky(["#0c1a2a", "#143a4a", "#2f7a78"]).stars(24, 21, 60);
  p.ball(24, 27, 17, ["#ffe9a0", "#e0a63a", "#8a5a1c"]).ball(24, 27, 14, [
    "#fffbe8",
    "#f2e2b4",
    "#c9b078",
  ]);
  for (let h = 0; h < 12; h++) {
    const a = (h * Math.PI) / 6;
    p.rect(
      Math.round(23.5 + Math.sin(a) * 11),
      Math.round(26.5 - Math.cos(a) * 11),
      1,
      h % 3 ? 1 : 2,
      "#4a2c10",
    );
  }
  for (let i = 0; i < 9; i++) p.rect(24, 27 - i, 1, 1, "#2a1608");
  for (let i = 0; i < 6; i++)
    p.rect(24 + i, 27 + Math.round(i * 0.6), 1, 1, "#c2453d");
  p.rect(23, 44, 2, 9, "#e0a63a");
  return p.ball(24, 55, 5, ["#ffe9a0", "#e0a63a", "#6e4514"]);
};

const stardew = () => {
  const p = board().sky(["#3a7bd0", "#7fbdea", "#ffe0a8", "#ffb46a"], 0, 38);
  p.ball(37, 28, 6, ["#fffbe0", "#ffe08a"]);
  p.ground(wave(32, 3, 8, 3), ["#4f9a56", "#2f6a44"], 14);
  p.rect(12, 27, 15, 11, "#a86a3c")
    .rect(12, 27, 15, 1, "#6a3c22")
    .rect(17, 31, 4, 7, "#4a2416")
    .rect(22, 30, 3, 3, "#ffe08a");
  for (let i = 0; i < 8; i++)
    p.rect(10 + i, 26 - i, 19 - i * 2, 1, i % 2 ? "#c2453d" : "#96302f");
  p.ground(() => 38, ["#5cb35a", "#3a8a4a", "#24603a"], 30);
  for (let y = 43; y < 62; y += 5)
    for (let x = 4; x < 44; x += 6)
      p.rect(x, y + 1, 5, 2, "#6a3c22")
        .rect(x + 1, y - 1, 1, 2, "#a8e06a")
        .rect(x + 3, y - 1, 1, 2, y % 2 ? "#ffcf5a" : "#ff7a6a");
  return p;
};

const hades = () => {
  const p = board().sky(["#1c0a14", "#5a1420", "#c2342a", "#ff8a3c"], 0, 48);
  p.ball(24, 27, 10, ["#fff2b0", "#ffc04a", "#ff7a30"]);
  for (const x of [3, 11, 32, 40]) {
    const top = x === 3 || x === 40 ? 9 : 17;
    p.rect(x, top, 5, 40, "#2a0c16")
      .rect(x - 1, top - 2, 7, 2, "#3f121c")
      .rect(x + 1, top, 1, 40, "#5a1a22");
  }
  p.ground(wave(46, 1.4, 3), ["#ff6a3a", "#a82a2a", "#3a0c18", "#12060c"], 18);
  return p
    .rect(20, 42, 9, 2, "#12060c")
    .rect(18, 41, 2, 2, "#12060c")
    .rect(29, 40, 2, 3, "#12060c")
    .rect(23, 36, 3, 6, "#12060c");
};

const wilds = () => {
  const p = board().sky(["#070a18", "#10183a", "#1e2c5c"]).stars(60, 41, 46);
  p.ball(36, 14, 7, ["#a8e8d0", "#3a9a8a", "#143c4a"]).ball(10, 9, 3, [
    "#ffb46a",
    "#a8482c",
  ]);
  p.ground(wave(46, 2, 9), ["#2f5a44", "#16302c", "#0a1414"], 16);
  p.fill((x, y) => {
    const r = Math.hypot(x - 24, y - 42);
    return y > 40 && r < 15
      ? shade(["#ffcf5a", "#a8682c", "#16302c"], r / 15, x, y)
      : null;
  });
  p.rect(5, 26, 1, 21, "#0a1414")
    .ball(6, 26, 6, ["#24604a", "#0f2a26"])
    .rect(18, 45, 13, 2, "#4a2416");
  for (let i = 0; i < 9; i++)
    p.rect(
      21 + Math.floor(i / 2),
      44 - i,
      7 - Math.floor(i / 2) * 2 + 1,
      1,
      i < 3 ? "#fffbe0" : i < 6 ? "#ffcf5a" : "#ff7a30",
    );
  return p;
};

const drawings = {
  expanse,
  severance,
  darknet,
  dune,
  reactor,
  cosmos,
  celeste,
  hollow,
  chrono,
  stardew,
  hades,
  wilds,
};
/** Every file of `public/covers`, by name. The dim ones sit under text. */
export const pictures: Record<string, Pixels> = Object.fromEntries([
  ...Object.entries(drawings).flatMap(([id, draw]) => [
    [id, draw()],
    [`${id}-dim`, draw().dim(0.5)],
  ]),
  ...[DAY, NIGHT, SPICE, STORM].map((look, at) => [`dune-${at}`, dune(look)]),
]);
