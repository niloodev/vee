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
  browserNotOpened: message(
    "Could not open the browser",
    "Não foi possível abrir o navegador",
  ),
  imageNotLoaded: message(
    "Could not download this cover. Try another one",
    "Não foi possível baixar esta capa. Tente outra",
  ),
};
