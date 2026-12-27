import { message } from "@/shared/i18n";

export const coverErrors = {
  missingKey: message(
    "Add your key in Settings, Integrations, to search",
    "Coloque sua chave em Configurações, Integrações, para buscar",
  ),
  invalidKey: message(
    "The key was refused. Check it in Settings, Integrations",
    "A chave foi recusada. Confira em Configurações, Integrações",
  ),
  tooMany: message(
    "Too many searches in a short time. Wait a minute and try again",
    "Muitas buscas em pouco tempo. Espere um minuto e tente de novo",
  ),
  failed: message(
    "The search did not work. Check your connection and try again",
    "A busca não funcionou. Confira sua conexão e tente de novo",
  ),
  keyRefused: message(
    "This key was refused. Copy it again, all of it, and paste it here",
    "Esta chave foi recusada. Copie de novo, inteira, e cole aqui",
  ),
  notAKey: message(
    "This does not look like the key. Copy it from the page and paste it here",
    "Isto não parece a chave. Copie da página e cole aqui",
  ),
  shortTmdbKey: message(
    "This is the short key of TMDB. The one Vee uses is the long text, API Read Access Token, on the same page",
    "Esta é a chave curta do TMDB. O Vee usa o texto longo, API Read Access Token, na mesma página",
  ),
  keyNotChecked: message(
    "Could not test the key. Check your connection and try again",
    "Não deu para testar a chave. Confira sua conexão e tente de novo",
  ),
  browserNotOpened: message(
    "Could not open the browser",
    "Não foi possível abrir o navegador",
  ),
  imageNotLoaded: message(
    "Could not download this cover. Try another one",
    "Não foi possível baixar esta capa. Tente outra",
  ),
};
