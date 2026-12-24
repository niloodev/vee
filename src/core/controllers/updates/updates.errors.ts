import { message } from "@/shared/i18n";

export const updateErrors = {
  releaseNotRead: message(
    "Could not read the version of Vee",
    "Não foi possível ler a versão do Vee",
  ),
  notChecked: message(
    "Could not look for updates. Check your connection and try again",
    "Não deu para procurar atualizações. Confira a conexão e tente de novo",
  ),
  notDownloaded: message(
    "The download failed. Check your connection and try again",
    "O download falhou. Confira a conexão e tente de novo",
  ),
  notTrusted: message(
    "The file is not a signed Vee installer, so it was discarded",
    "O arquivo não é um instalador assinado do Vee e foi descartado",
  ),
  notInstalled: message(
    "Windows did not open the installer. Nothing was changed",
    "O Windows não abriu o instalador. Nada mudou",
  ),
  pageNotOpened: message(
    "Could not open the browser",
    "Não foi possível abrir o navegador",
  ),
};
