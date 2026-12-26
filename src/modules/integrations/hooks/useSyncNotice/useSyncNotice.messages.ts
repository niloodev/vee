import { formatMoment } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  offline: (service: string) =>
    message(
      `Could not reach ${service}. Check your connection and try again`,
      `Sem resposta: ${service}. Confira a conexão e tente de novo`,
    ),
  stale: (service: string) =>
    message(
      `${service} has not answered for more than a day`,
      `Sem resposta há mais de um dia: ${service}`,
    ),
  lastSync: (moment: string) => {
    const at = formatMoment(moment);
    return message(
      `Last updated ${at.en}. Vee keeps trying.`,
      `Última atualização: ${at["pt-BR"]}. O Vee continua tentando.`,
    );
  },
};
