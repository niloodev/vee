import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { crc32, deflateSync } from "node:zlib";

const POSTER_WIDTH = 120;
const POSTER_HEIGHT = 180;
const ITEMS_PER_DOMAIN = 100;
const output = resolve(
  process.argv[2] ?? resolve(import.meta.dirname, "library.json"),
);

const MEDIA_TITLES = [
  "Severance",
  "Arcane",
  "The Bear",
  "Dark",
  "Andor",
  "Perfect Days",
  "Past Lives",
  "Hardcore History",
  "Reply All",
  "Kurzgesagt: In a Nutshell",
  "The Long and Unexpected Journey of a Very Patient Lighthouse Keeper and Her Seven Cats",
  "Blue Eye Samurai",
];
const GAME_TITLES = [
  "Hades II",
  "Celeste",
  "Outer Wilds",
  "Disco Elysium: The Final Cut",
  "Chrono Trigger",
  "Super Metroid",
  "Balatro",
  "Tunic",
  "The Legend of Zelda: A Link to the Past",
  "A Short Hike",
  "Pentiment",
  "Return of the Obra Dinn and the Very Long Subtitle That Never Ends",
];
const GENRES = ["Drama", "Sci-fi", "Comedy", "Mystery", "RPG", "Platformer"];
const PALETTES = [
  ["#1b3a5c", "#e8a33d"],
  ["#2d1b3c", "#d94f70"],
  ["#0f3b2e", "#8fd694"],
  ["#3c2a1b", "#f2d0a4"],
  ["#1a1a2e", "#4ea8de"],
  ["#40100f", "#ffb38a"],
  ["#e9e4d4", "#c9b79c"],
];
const MEDIA_STATUSES = [
  "watching",
  "backlog",
  "completed",
  "dropped",
  "archived",
];
const MEDIA_TYPES = [
  ["Series", "eps", 10],
  ["Film", "min", 128],
  ["Podcast", "eps", 0],
  ["Video series", "videos", 42],
];
const GAME_COLORS = ["", "#ff8a4c", "#9b5de5", "#f15bb5", "#00bbf9", ""];

const chunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
};

const channels = (hex) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

const poster = (
  [top, bottom],
  width = POSTER_WIDTH,
  height = POSTER_HEIGHT,
) => {
  const [from, to] = [channels(top), channels(bottom)];
  const rows = [];
  for (let y = 0; y < height; y += 1) {
    const mix = y / (height - 1);
    const pixel = from.map((value, index) =>
      Math.round(value + (to[index] - value) * mix),
    );
    rows.push(
      Buffer.from([0, ...Array.from({ length: width }, () => pixel).flat()]),
    );
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
};

const pick = (list, index) => list[index % list.length];
const titleOf = (titles, index) =>
  index < titles.length
    ? titles[index]
    : `${pick(titles, index)} ${Math.floor(index / titles.length) + 1}`;
const withCover = (index) => index % 5 !== 3;

const mediaItem = (index) => {
  const [type, unit, total] = pick(MEDIA_TYPES, index);
  const status = pick(MEDIA_STATUSES, index);
  return {
    uid: `critic-media-${index}`,
    domain: "media",
    title: titleOf(MEDIA_TITLES, index),
    type,
    status,
    unit,
    total,
    value: status === "completed" ? total : Math.min(total, index % 7),
    epDuration: unit === "eps" ? 45 : 0,
    rating: index % 6,
    year: index % 9 === 4 ? undefined : 1990 + (index % 35),
    genres:
      index % 4 === 2 ? [] : [pick(GENRES, index), pick(GENRES, index + 2)],
    subtitle: index % 3 === 0 ? "Season 2" : "",
    synopsis:
      index % 4 === 1
        ? ""
        : "A quiet story about people who keep going when nobody is watching.",
    notes: index % 5 === 0 ? "Watch with the lights off." : "",
    cover: withCover(index) ? poster(pick(PALETTES, index)) : "",
  };
};

const gameItem = (index) => ({
  uid: `critic-games-${index}`,
  domain: "games",
  title: titleOf(GAME_TITLES, index),
  status: index % 4 === 3 ? "archived" : "installed",
  gameType: index % 3 === 0 ? "Emulated" : "Native",
  platform: index % 3 === 0 ? "SNES" : "Windows",
  developer: index % 4 === 1 ? "" : "Supergiant Games",
  publisher: "",
  playtime: (index * 37) % 4000,
  rating: index % 6,
  year: index % 9 === 4 ? undefined : 1991 + (index % 34),
  genres: [pick(GENRES, index + 4)],
  description: index % 4 === 1 ? "" : "Run, die, learn, and try again.",
  color: pick(GAME_COLORS, index),
  cover: withCover(index) ? poster(pick(PALETTES, index + 3)) : "",
  icon: index % 2 === 0 ? poster(pick(PALETTES, index + 1), 32, 32) : "",
});

const daysAgo = (days) =>
  new Date(Date.UTC(2026, 11, 13 - days, 20)).toISOString();

const items = [
  ...Array.from({ length: ITEMS_PER_DOMAIN }, (_, index) => mediaItem(index)),
  ...Array.from({ length: ITEMS_PER_DOMAIN }, (_, index) => gameItem(index)),
];
const progress = Array.from({ length: 40 }, (_, index) => ({
  uid: `critic-progress-${index}`,
  itemUid: index % 2 === 0 ? `critic-media-${index}` : `critic-games-${index}`,
  minutes: 20 + ((index * 13) % 140),
  loggedAt: daysAgo(index % 20),
}));

writeFileSync(
  output,
  JSON.stringify(
    { app: "vee", version: 1, exportedAt: daysAgo(0), items, progress },
    null,
    2,
  ),
);
console.log(
  `Wrote ${items.length} items and ${progress.length} progress entries to ${output}`,
);
