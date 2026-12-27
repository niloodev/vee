import type { IIntegration } from "@/core/models/integrations";
import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { formatMoment } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  ...integrationMessages,
  connectedAs: (name: string) =>
    message(`Connected as ${name}`, `Conectado: ${name}`),
  connected: message("Connected", "Conectado"),
  notConnected: message("Not connected", "Não conectado"),
  lost: message("Access lost", "Acesso perdido"),
  waiting: message("Waiting for you", "Esperando você"),
  never: message("Not updated yet", "Ainda não atualizou"),
  updated: (moment: string) => {
    const at = formatMoment(moment);
    return message(`Updated ${at.en}`, `Atualizado ${at["pt-BR"]}`);
  },
  progress: (done: number, total: number) =>
    message(`${done} of ${total}`, `${done} de ${total}`),
  keepUsing: message(
    "You can close Settings and keep using Vee.",
    "Pode fechar as Configurações e continuar usando o Vee.",
  ),
  stop: message("Stop", "Parar"),
  stopHint: message(
    "What already came in stays, and you can choose the rest later.",
    "O que já entrou fica, e dá para escolher o resto depois.",
  ),
  account: message("Account", "Conta"),
  useKey: message("Use a key", "Usar uma chave"),
  changeKey: message("Use another key", "Usar outra chave"),
  openAgain: message("Open again", "Abrir de novo"),
  cancel: message("Cancel", "Cancelar"),
  update: message("Update now", "Atualizar agora"),
  disconnect: message("Disconnect", "Desconectar"),
  auto: message("Update automatically", "Atualizar automaticamente"),
  autoHint: message(
    "While Vee is open. New titles and progress come in; what you change in Vee stays.",
    "Com o Vee aberto. Títulos novos e progresso entram; o que você muda no Vee fica.",
  ),
  chooseTitle: message(
    "Nothing comes in before you choose",
    "Nada entra antes de você escolher",
  ),
  chooseHint: message(
    "See your titles and pick which ones go to your library. After that, it is automatic.",
    "Veja seus títulos e marque os que vão para a biblioteca. Depois, é automático.",
  ),
  disconnectDialog: (name: string) =>
    message(`Disconnect: ${name}`, `Desconectar: ${name}`),
  disconnectQuestion: (access: IIntegration["access"] | "local") =>
    access === "key"
      ? message(
          "Your titles stay in Vee, but stop being updated. The saved key is deleted from here, and keeps working until you revoke it on its page.",
          "Seus títulos continuam no Vee, mas param de atualizar. A chave é apagada daqui, e continua valendo até você revogar na página dela.",
        )
      : access !== "local"
        ? message(
            "Your titles stay in Vee, but stop being updated. The saved access is deleted.",
            "Seus títulos continuam no Vee, mas param de atualizar. O acesso salvo é apagado.",
          )
        : message(
            "Your titles stay in Vee, but stop being updated.",
            "Seus títulos continuam no Vee, mas param de atualizar.",
          ),
};
