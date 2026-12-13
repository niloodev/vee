import { message } from "@/shared/i18n";

const TMDB_NOTICE =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";

export const messages = {
  search: message("Cover search", "Busca de capas"),
  about: message(
    "Vee goes online only when you search for an image. Games and series work without a key. A free key of your own, stored only on this machine, adds more results.",
    "O Vee só usa a internet ao buscar imagens. Jogos e séries funcionam sem chave. Uma chave gratuita sua, guardada só neste computador, traz mais resultados.",
  ),
  tmdb: message(
    "TMDB read access token, for films and series",
    "Token de leitura do TMDB, para filmes e séries",
  ),
  tmdbHint: message(
    "Get it at themoviedb.org/settings/api, under API Read Access Token",
    "Pegue em themoviedb.org/settings/api, em API Read Access Token",
  ),
  grid: message(
    "SteamGridDB key, for games",
    "Chave do SteamGridDB, para jogos",
  ),
  gridHint: message(
    "Get it at steamgriddb.com/profile/preferences/api",
    "Pegue em steamgriddb.com/profile/preferences/api",
  ),
  credits: message("Credits", "Créditos"),
  notice: message(
    `${TMDB_NOTICE} Game images come from Steam and SteamGridDB, and series images from TVmaze, under CC BY-SA.`,
    `${TMDB_NOTICE} As imagens de jogos vêm da Steam e do SteamGridDB, e as de séries também do TVmaze, sob CC BY-SA.`,
  ),
};
