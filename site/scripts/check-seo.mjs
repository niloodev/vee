import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (file) => readFileSync(join("dist", file), "utf8");
const problems = [];
const report = [];

const VERSIONS = [
  {
    file: "index.html",
    path: "",
    lang: "pt-BR",
    locale: "pt_BR",
    words: [
      "Lembre em que episódio você parou",
      "app para Windows",
      "Você fecha o Celeste",
      "Nada sai sem você saber",
      "E o que eu vejo na Netflix?",
    ],
    foreign: /\b(the|your|you|with|and)\b/i,
  },
  {
    file: "en/index.html",
    path: "en/",
    lang: "en",
    locale: "en_US",
    words: [
      "Remember which episode you are on",
      "Windows app",
      "You close Celeste",
      "Nothing leaves without you knowing",
      "What about what I watch on Netflix?",
    ],
    foreign: /[ãõçáéíóúâêô]|\b(você|para|com|uma|sua|seu|jogos|não)\b/i,
  },
];

const site =
  /<link rel="canonical" href="([^"]+)"/.exec(read("index.html"))?.[1] ?? "";
if (!/^https:\/\/[^/]+\/$/.test(site))
  problems.push(`the address of the site is "${site}"`);

/** Names that look like the other language. */
const NAMES = /The Expanse|github\.com/g;
const seen = { title: new Set(), description: new Set(), image: new Set() };
for (const { file, path, lang, locale, words, foreign } of VERSIONS) {
  const expect = (isRight, problem) =>
    isRight || problems.push(`${file}: ${problem}`);
  const html = read(file);
  const url = site + path;
  const meta = (name) =>
    new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(
      html,
    )?.[1];
  const count = (pattern) => (html.match(pattern) ?? []).length;
  const body = html
    .slice(html.indexOf("<body"))
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ");
  const text = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
  const description = meta("description") ?? "";

  expect(html.includes(`<html lang="${lang}"`), `lang is not ${lang}`);
  expect(
    html.includes(`<link rel="canonical" href="${url}"`) &&
      count(/<link rel="canonical"/g) === 1,
    "the canonical is not the address of the page",
  );
  const alternates = [
    ...html.matchAll(
      /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g,
    ),
  ].map(([, language, href]) => `${language} ${href}`);
  expect(
    alternates.join() ===
      [`pt-BR ${site}`, `en ${site}en/`, `x-default ${site}en/`].join(),
    `hreflang is ${alternates.join(", ")}`,
  );
  expect(
    title.length >= 30 && title.length <= 60,
    `title has ${title.length} characters`,
  );
  expect(
    description.length >= 120 && description.length <= 160,
    `description has ${description.length} characters`,
  );
  for (const [kind, value] of [
    ["title", title],
    ["description", description],
    ["image", meta("og:image")],
  ]) {
    expect(!seen[kind].has(value), `the ${kind} is the one of another page`);
    seen[kind].add(value);
  }
  expect(count(/<h1[\s>]/g) === 1, `${count(/<h1[\s>]/g)} h1`);
  expect(!/<meta name="robots"[^>]*noindex/.test(html), "the page is noindex");
  for (const name of [
    "og:type",
    "og:site_name",
    "og:locale:alternate",
    "og:title",
    "og:description",
    "og:image:alt",
    "twitter:card",
    "twitter:title",
    "twitter:description",
    "twitter:image",
  ])
    expect(meta(name), `${name} is missing`);
  expect(meta("og:locale") === locale, `og:locale is not ${locale}`);
  expect(meta("og:url") === url, "og:url is not the canonical");
  expect(
    meta("og:image")?.startsWith(site) &&
      existsSync(join("dist", meta("og:image").slice(site.length))),
    "og:image does not exist",
  );
  for (const each of words)
    expect(text.includes(each), `"${each}" is not in the HTML`);
  const said = [
    ...body
      .replace(/<(\w+)[^>]* hreflang=[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, "\n")
      .split("\n"),
    ...[
      ...body.matchAll(/ (?:aria-label|title|placeholder|alt)="([^"]*)"/g),
    ].map(([, value]) => value),
    title,
    description,
  ];
  const strange = said.filter(
    (each) =>
      foreign.test(each.replace(NAMES, "")) &&
      !/^(PT, Português|EN, English)$/.test(each),
  );
  expect(!strange.length, `in another language: ${strange.join(" | ")}`);
  [...html.matchAll(/<h([1-6])[\s>]/g)]
    .map(([, level]) => Number(level))
    .reduce((before, level) => {
      expect(
        level <= before + 1,
        `a heading jumps from h${before} to h${level}`,
      );
      return level;
    }, 0);
  expect(!/<img(?![^>]*\balt=)/.test(html), "an image has no alt");
  for (const [, id] of html.matchAll(/<a[^>]* href="#([^"]+)"/g))
    expect(html.includes(`id="${id}"`), `#${id} goes nowhere`);

  const graph = JSON.parse(
    /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1] ??
      '{"@graph":[]}',
  )["@graph"];
  const app = graph.find((node) => node["@type"] === "SoftwareApplication");
  const page = graph.find((node) => node["@type"] === "WebPage");
  expect(
    page?.url === url && page.inLanguage === lang,
    "the data is about another page",
  );
  expect(
    app?.author["@id"] === "https://www.niloo.dev/#person",
    "the author is not the person of the portfolio",
  );
  expect(
    app && html.includes(`href="${app.downloadUrl}"`),
    "the download in the data is not the one in the page",
  );
  expect(!app?.aggregateRating, "there is a rating nobody gave");
  expect(
    read("sitemap.xml").includes(`<loc>${url}</loc>`),
    "the sitemap does not list the page",
  );
  expect(read("llms.txt").includes(`(${url})`), "llms.txt does not link here");
  report.push(
    `${url} title ${title.length}, description ${description.length}, ${text.split(" ").length} words, ${Math.round(html.length / 1024)} KB`,
  );
}

if (!read("robots.txt").includes(`Sitemap: ${site}sitemap.xml`))
  problems.push("robots.txt does not point to the sitemap");
if (!read("404.html").includes('content="noindex"'))
  problems.push("404.html can be indexed");

if (problems.length) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`SEO ok\n${report.join("\n")}`);
