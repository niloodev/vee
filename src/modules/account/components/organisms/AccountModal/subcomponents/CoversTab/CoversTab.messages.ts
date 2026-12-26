import { message } from "@/shared/i18n";

/** TMDB asks for this exact sentence, so it is not translated. */
export const TMDB_NOTICE =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";

export const messages = {
  search: message("Cover search", "Busca de capas"),
  about: message(
    "Vee searches for images only when you ask. It works without a key. A free key of your own, stored only on this machine, adds more results.",
    "O Vee só busca imagens quando você pede. Funciona sem chave. Uma chave gratuita sua, guardada só aqui, traz mais resultados.",
  ),
  tmdb: message(
    "TMDB read access token, for films and series",
    "Token do TMDB (filmes e séries)",
  ),
  tmdbHint: message(
    "Get it at themoviedb.org/settings/api, under API Read Access Token",
    "Pegue em themoviedb.org/settings/api, em API Read Access Token",
  ),
  grid: message("SteamGridDB key, for games", "Chave do SteamGridDB (jogos)"),
  gridHint: message(
    "Get it at steamgriddb.com/profile/preferences/api",
    "Pegue em steamgriddb.com/profile/preferences/api",
  ),
  credits: message("Credits", "Créditos"),
  sources: message(
    "Games: Steam and SteamGridDB. Films and series: Cinemeta. Series: also TVmaze (CC BY-SA).",
    "Jogos: Steam e SteamGridDB. Filmes e séries: Cinemeta. Séries: também TVmaze (CC BY-SA).",
  ),
};
