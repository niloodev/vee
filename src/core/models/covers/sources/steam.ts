import { requestJson } from "../covers.request";
import { steamSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const SEARCH = "https://store.steampowered.com/api/storesearch/";
const IMAGES = "https://shared.steamstatic.com/store_item_assets/steam/apps";
const MAX_RESULTS = 6;

/** The store does not say who has a vertical cover. The ones without it are dropped when the thumbnail does not load. */
export const searchSteam: SearchSource = async ({ title }) => {
  const params = new URLSearchParams({ term: title, l: "english", cc: "us" });
  const { items } = await requestJson(`${SEARCH}?${params}`, steamSearchSchema);
  return items
    .filter((item) => item.type === "app")
    .slice(0, MAX_RESULTS)
    .map((item) => ({
      id: `steam-${item.id}`,
      title: item.name,
      thumb: `${IMAGES}/${item.id}/library_600x900.jpg`,
      image: `${IMAGES}/${item.id}/library_600x900_2x.jpg`,
    }));
};
