import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  stepLanguage: message("Language", "Idioma"),
  stepProfile: message("Profile", "Perfil"),
  stepAccounts: message("Accounts", "Contas"),
  name: message("Name your operator profile", "Dê um nome ao seu perfil"),
  local: message(
    "Everything stays on this machine",
    "Tudo fica neste computador",
  ),
  cancel: message("Cancel", "Cancelar"),
  back: message("Back", "Voltar"),
  start: message("Get started", "Começar"),
  next: message("Next", "Avançar"),
  enter: message("Enter Vee", "Entrar"),
  enterWithout: message("Not now, enter Vee", "Agora não, entrar"),
  samplesFailed: (error: Message) =>
    message(
      `${error.en}. Enter again to go on without the samples`,
      `${error["pt-BR"]}. Entre de novo para seguir sem os exemplos`,
    ),
};
