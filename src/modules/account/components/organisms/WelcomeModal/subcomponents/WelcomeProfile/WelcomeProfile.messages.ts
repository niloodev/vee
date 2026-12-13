import { profileMessages } from "@/modules/account/account.messages";
import { message } from "@/shared/i18n";

export const messages = {
  ...profileMessages,
  prompt: message("set up your operator profile", "configure seu perfil"),
  samples: message("Add sample titles", "Adicionar títulos de exemplo"),
  samplesHint: message(
    "Add sample titles to look around",
    "Adicionar títulos de exemplo",
  ),
};
