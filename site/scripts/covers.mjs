import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";

import { createServer } from "vite";

const OUT = "public/covers";
const SCALE = 8;

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, sum]);
};

/** A PNG with a palette: a few KB for a drawing with few colors. */
function png({ w, h, data }) {
  const palette = [...new Set(data)];
  if (palette.length > 256) throw new Error("Too many colors for a palette");
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w * SCALE, 0);
  header.writeUInt32BE(h * SCALE, 4);
  header.set([8, 3, 0, 0, 0], 8);
  const rows = Buffer.alloc(h * SCALE * (w * SCALE + 1));
  for (let y = 0; y < h * SCALE; y++)
    for (let x = 0; x < w * SCALE; x++)
      rows[y * (w * SCALE + 1) + x + 1] = palette.indexOf(
        data[Math.floor(y / SCALE) * w + Math.floor(x / SCALE)],
      );
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk(
      "PLTE",
      Buffer.from(palette.map((color) => color.slice(1)).join(""), "hex"),
    ),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
const { pictures } = await vite.ssrLoadModule("/drawings/covers.ts");
mkdirSync(OUT, { recursive: true });
let bytes = 0;
for (const [name, picture] of Object.entries(pictures)) {
  const file = png(picture);
  bytes += file.length;
  writeFileSync(join(OUT, `${name}.png`), file);
}
await vite.close();
console.log(
  `Drew ${Object.keys(pictures).length} covers, ${Math.round(bytes / 1024)} KB.`,
);
