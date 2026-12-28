import { LANGUAGE, type Language, PATHS, say } from "./language";
import { INSTALLER, REPO, SIZE, UPDATED, VERSION } from "./site";

export { PATHS, UPDATED };

export const TITLE = say(
  "Vee: track your shows, films and games on your PC",
  "Vee: app para organizar séries, filmes e jogos no PC",
);
export const DESCRIPTION = say(
  "Remember which episode you are on and launch your games from one place. Vee is free, for Windows, and keeps it all on your computer, with no account.",
  "Lembre em que episódio você parou e abra seus jogos de um lugar só. O Vee é grátis, para Windows, e guarda tudo no seu computador, sem criar conta.",
);
export const SHARE_IMAGE = say("og-en.png", "og.png");
export const SHARE_ALT = say(
  "The frog of Vee watching TV in a pixel art room, next to the title: remember which episode you are on",
  "O sapo do Vee vendo TV num quarto em pixel art, ao lado do título: lembre em que episódio você parou",
);
const TAGS: Record<Language, string> = { pt: "pt-BR", en: "en" };
export const TAG = TAGS[LANGUAGE];
export const LOCALE = say("en_US", "pt_BR");
export const OTHER_LOCALE = say("pt_BR", "en_US");
/** The addresses of the page, for search engines to show each person the right one. Whoever reads neither language gets the English one. */
export const alternates = (site: string) => [
  [TAGS.pt, site + PATHS.pt],
  [TAGS.en, site + PATHS.en],
  ["x-default", site + PATHS.en],
];
const PROJECT = "https://www.niloo.dev/projects/vee";
const PROJECT_PT = "https://www.niloo.dev/pt/projects/vee";

/** The same person the portfolio describes in full: the same @id ties the sites to one entity. */
const author = {
  "@type": "Person",
  "@id": "https://www.niloo.dev/#person",
  name: "Ezequiel Nilo",
  alternateName: "niloodev",
  url: "https://www.niloo.dev",
  sameAs: ["https://github.com/niloodev", "https://www.npmjs.com/~niloodev"],
};

/** There are no ratings because nobody rated it yet: never make one up. */
export const structuredData = (site: string) => {
  const url = site + PATHS[LANGUAGE];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site}#site`,
        name: "Vee",
        url: site,
        inLanguage: Object.values(TAGS),
        publisher: { "@id": author["@id"] },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: TAG,
        isPartOf: { "@id": `${site}#site` },
        mainEntity: { "@id": `${site}#app` },
        primaryImageOfPage: site + SHARE_IMAGE,
        dateModified: UPDATED,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${site}#app`,
        name: "Vee",
        description: DESCRIPTION,
        url,
        image: site + SHARE_IMAGE,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Windows 10, Windows 11",
        softwareVersion: VERSION,
        downloadUrl: INSTALLER,
        releaseNotes: `${REPO}/releases/tag/v${VERSION}`,
        fileSize: SIZE,
        inLanguage: Object.values(TAGS),
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "BRL" },
        sameAs: [REPO, PROJECT, PROJECT_PT],
        author,
      },
    ],
  };
};

/** One file for the whole site, in English. */
export const llms = (site: string) => `# Vee

> A free Windows app that keeps track of the shows, films, podcasts and games of a person, marks where they stopped and launches their games. Everything stays on their computer.

Vee is for people who watch series and play on a PC. It marks the episode and the minute, adds up the hours, keeps notes and covers, and launches games from Steam, from emulators or from any program.

- System: Windows 10 and 11
- Price: free and open source, MIT license
- Languages of the app: English and Brazilian Portuguese
- Current version: ${VERSION}
- Data: a file on the person's computer, with no account, no server and no trackers
- Optional accounts, read only: Steam, Stremio and RecompLauncher
- What does not come from Steam or Stremio, such as Netflix, is added by hand

## Links

- [Site in English](${site + PATHS.en})
- [Site in Portuguese](${site + PATHS.pt})
- [Installer](${INSTALLER})
- [Release notes](${REPO}/releases)
- [Source](${REPO})
- [About the project](${PROJECT})
- [Author: Ezequiel Nilo (niloodev)](https://www.niloo.dev)
`;
