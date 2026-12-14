import { requestJson } from "../covers.request";
import { steamSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const SEARCH = "https://store.steampowered.com/api/storesearch/";
const IMAGES = "https://shared.steamstatic.com/store_item_assets/steam/apps";
const MAX_RESULTS = 6;

const FILES: Record<"cover" | "banner", { thumb: string; image: string }> = {
  cover: { thumb: "library_600x900.jpg", image: "library_600x900_2x.jpg" },
  banner: { thumb: "library_hero.jpg", image: "library_hero.jpg" },
};

/** The banner is the library hero: the art without the logo, since the featured card writes the title over it. The store does not say who has a vertical cover or a hero. The ones without it are dropped when the thumbnail does not load. */
export const searchSteam: SearchSource = async ({ shape, title }) => {
  const files = FILES[shape === "banner" ? "banner" : "cover"];
  const params = new URLSearchParams({ term: title, l: "english", cc: "us" });
  const { items } = await requestJson(`${SEARCH}?${params}`, steamSearchSchema);
  return items
    .filter((item) => item.type === "app")
    .slice(0, MAX_RESULTS)
    .map((item) => ({
      id: `steam-${item.id}`,
      title: item.name,
      thumb: `${IMAGES}/${item.id}/${files.thumb}`,
      image: `${IMAGES}/${item.id}/${files.image}`,
    }));
};
