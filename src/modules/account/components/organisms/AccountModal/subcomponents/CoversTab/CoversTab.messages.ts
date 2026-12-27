import { message } from "@/shared/i18n";

/** TMDB asks for this exact sentence, so it is not translated. */
export const TMDB_NOTICE =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";

export const messages = {
  search: message("Cover search", "Busca de capas"),
  about: message(
    "The search only runs when you ask. It works without a key. A free key of your own, stored only on this machine, adds more results.",
    "A busca só roda quando você pede. Funciona sem chave. Uma chave gratuita sua, guardada só aqui, traz mais resultados.",
  ),
  tmdb: message("Films and series", "Filmes e séries"),
  tmdbLogIn: message(
    "Open the page and log in to TMDB. Creating an account is free.",
    "Abra a página e entre no TMDB. Criar uma conta é grátis.",
  ),
  tmdbAsk: message(
    "The first time, the site asks what the key is for: say it is personal, and that the app is called Vee.",
    "Na primeira vez, o site pergunta para que é a chave: diga que é pessoal, e que o app se chama Vee.",
  ),
  tmdbCopy: message(
    "Copy the long text, API Read Access Token, and paste it below.",
    "Copie o texto longo, API Read Access Token, e cole abaixo.",
  ),
  grid: message("Games", "Jogos"),
  gridLogIn: message(
    "Open the page and log in to SteamGridDB with your Steam account.",
    "Abra a página e entre no SteamGridDB com a sua conta da Steam.",
  ),
  gridCreate: message(
    "Create a key on that page, if there is none yet.",
    "Crie uma chave nessa página, se ainda não houver uma.",
  ),
  gridCopy: message(
    "Copy the key and paste it below.",
    "Copie a chave e cole abaixo.",
  ),
  credits: message("Credits", "Créditos"),
  sources: message(
    "Games: Steam and SteamGridDB. Films and series: Cinemeta. Series: also TVmaze (CC BY-SA).",
    "Jogos: Steam e SteamGridDB. Filmes e séries: Cinemeta. Séries: também TVmaze (CC BY-SA).",
  ),
};
