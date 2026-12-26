import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { formatMoment } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  ...integrationMessages,
  updating: message("Updating…", "Atualizando…"),
  update: (lastSyncAt: string | null) => {
    if (!lastSyncAt)
      return message("Update from your accounts", "Atualizar das suas contas");
    const at = formatMoment(lastSyncAt);
    return message(
      `Update from your accounts (last: ${at.en})`,
      `Atualizar das suas contas (última: ${at["pt-BR"]})`,
    );
  },
  done: (updated: number) =>
    updated === 0
      ? message("Everything is up to date", "Tudo em dia")
      : updated === 1
        ? message("1 title updated", "1 título atualizado")
        : message(
            `${updated} titles updated`,
            `${updated} títulos atualizados`,
          ),
};
