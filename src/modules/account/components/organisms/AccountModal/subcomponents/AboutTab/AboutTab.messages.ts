import { message, untranslated } from "@/shared/i18n";

export const messages = {
  version: (version: string) => untranslated(`Vee ${version}`),
  noVersion: untranslated("Vee"),
  notChecked: message("Not checked yet", "Ainda não procurou"),
  lastFailed: message("The last check failed", "A última procura falhou"),
  checkNow: message("Check now", "Procurar agora"),
  fixedCopy: message(
    "This copy does not update itself. New versions are on GitHub",
    "Esta cópia não se atualiza sozinha. As versões novas estão no GitHub",
  ),
  auto: message("Check when Vee opens", "Procurar ao abrir o Vee"),
  autoHint: message(
    "Asks GitHub for the latest version, and once a day while Vee stays open. Nothing is downloaded before you agree, and nothing of yours is sent.",
    "Pergunta ao GitHub qual é a última versão, e uma vez por dia com o Vee aberto. Nada é baixado sem você aceitar, e nada seu é enviado.",
  ),
  releases: message("All versions", "Todas as versões"),
  releasesHint: message(
    "Installers and notes, on GitHub",
    "Instaladores e novidades, no GitHub",
  ),
};
