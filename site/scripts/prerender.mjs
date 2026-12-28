import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const OUT = "dist";
const server = pathToFileURL("dist-ssr/entry-server.js").href;
/** The same page twice: the address of the import says the language. */
const versions = [await import(`${server}?pt`), await import(`${server}?en`)];
const [main] = versions;

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "vee.niloo.dev";
const site = `https://${host}/`;
const save = (file, text) => writeFileSync(join(OUT, file), text);
const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const template = readFileSync(join(OUT, "index.html"), "utf8");
const base = /src="([^"]*)assets\//.exec(template)?.[1];
if (base === undefined) throw new Error("No script found in index.html");
const fonts = readdirSync(join(OUT, "assets")).filter((file) =>
  /^(jetbrains-mono-latin-wght|vt323-latin-400|silkscreen-latin-400)-normal-.*\.woff2$/.test(
    file,
  ),
);
if (fonts.length !== 3)
  throw new Error(`Expected 3 fonts to preload, found ${fonts.length}`);

const meta = (kind, name, content) =>
  `<meta ${kind}="${name}" content="${escape(content)}" />`;
const preloads = fonts.map(
  (file) =>
    `<link rel="preload" href="${base}assets/${file}" as="font" type="font/woff2" crossorigin />`,
);
const share = (version) => {
  const { TITLE, DESCRIPTION, SHARE_ALT } = version;
  const url = site + version.PATHS[version.LANGUAGE];
  const image = site + version.SHARE_IMAGE;
  return [
    `<link rel="canonical" href="${url}" />`,
    ...version
      .alternates(site)
      .map(
        ([language, href]) =>
          `<link rel="alternate" hreflang="${language}" href="${href}" />`,
      ),
    meta("name", "description", DESCRIPTION),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Vee"),
    meta("property", "og:locale", version.LOCALE),
    meta("property", "og:locale:alternate", version.OTHER_LOCALE),
    meta("property", "og:title", TITLE),
    meta("property", "og:description", DESCRIPTION),
    meta("property", "og:url", url),
    meta("property", "og:image", image),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", SHARE_ALT),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", TITLE),
    meta("name", "twitter:description", DESCRIPTION),
    meta("name", "twitter:image", image),
    meta("name", "twitter:image:alt", SHARE_ALT),
    `<script type="application/ld+json">${JSON.stringify(version.structuredData(site)).replaceAll("<", "\\u003c")}</script>`,
  ];
};
const page = (language, title, tags, body) =>
  template
    .replace('<html lang="pt-BR"', `<html lang="${language}"`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`)
    .replace('<div id="root"></div>', () => body);

for (const version of versions) {
  const folder = version.PATHS[version.LANGUAGE];
  mkdirSync(join(OUT, folder), { recursive: true });
  save(
    `${folder}index.html`,
    page(
      version.TAG,
      version.TITLE,
      [...preloads, ...share(version)],
      `<div id="root">${await version.render()}</div>`,
    ),
  );
}
save(
  "404.html",
  page(
    main.TAG,
    "Página não encontrada | Vee",
    [meta("name", "robots", "noindex")],
    await main.renderLost(),
  ).replace(/<script type="module".*?<\/script>/, ""),
);

save("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
save(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${versions.map(({ LANGUAGE, PATHS, UPDATED }) => `  <url><loc>${site}${PATHS[LANGUAGE]}</loc><lastmod>${UPDATED}</lastmod></url>`).join("\n")}
</urlset>
`,
);
save("llms.txt", main.llms(site));
rmSync("dist-ssr", { recursive: true, force: true });
console.log(
  `Drew the page in ${versions.length} languages, 404.html, robots.txt, sitemap.xml and llms.txt for ${site}`,
);
