import { requestWithKey } from "../covers.request";
import { gameSearchSchema, gridSearchSchema } from "../covers.schemas";
import type { CoverShape, SearchSource } from "../covers.types";

const API = "https://www.steamgriddb.com/api/v2";
const SAFE = "types=static&nsfw=false&humor=false";
const MAX_GAMES = 3;

const PATHS: Record<CoverShape, (gameId: number) => string> = {
  cover: (gameId) =>
    `grids/game/${gameId}?dimensions=600x900&${SAFE}&mimes=image/png,image/jpeg,image/webp`,
  banner: (gameId) =>
    `heroes/game/${gameId}?${SAFE}&mimes=image/png,image/jpeg,image/webp`,
  icon: (gameId) => `icons/game/${gameId}?${SAFE}&mimes=image/png`,
};

export const checkSteamGridDbKey = async (key: string) => {
  await requestWithKey(`${API}/search/autocomplete/vee`, key, gameSearchSchema);
};

export const searchSteamGridDb: SearchSource = async ({
  shape,
  title,
  keys,
}) => {
  const key = keys.steamGridDbKey;
  const games = await requestWithKey(
    `${API}/search/autocomplete/${encodeURIComponent(title)}`,
    key,
    gameSearchSchema,
  );
  const found = await Promise.all(
    games.data.slice(0, MAX_GAMES).map(async (game) => {
      const images = await requestWithKey(
        `${API}/${PATHS[shape](game.id)}`,
        key,
        gridSearchSchema,
      );
      return images.data.map((image) => ({
        id: `steamgriddb-${image.id}`,
        title: game.name,
        year: game.release_date
          ? new Date(game.release_date * 1000).getUTCFullYear()
          : undefined,
        thumb: image.thumb,
        image: image.url,
      }));
    }),
  );
  return found.flat();
};
