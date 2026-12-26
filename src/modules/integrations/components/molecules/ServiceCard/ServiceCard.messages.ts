import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { formatMoment } from "@/modules/integrations/integrations.utils";
import { message } from "@/shared/i18n";

export const messages = {
  ...integrationMessages,
  connectedAs: (name: string) =>
    message(`Connected as ${name}`, `Conectado: ${name}`),
  connected: message("Connected", "Conectado"),
  notConnected: message("Not connected", "Não conectado"),
  reading: message("Reading your account…", "Lendo sua conta…"),
  syncing: message("Updating…", "Atualizando…"),
  never: message("Not updated yet", "Ainda não atualizou"),
  updated: (moment: string) => {
    const at = formatMoment(moment);
    return message(`Updated ${at.en}`, `Atualizado ${at["pt-BR"]}`);
  },
  importing: message("Bringing your titles in", "Trazendo seus títulos"),
  progress: (done: number, total: number) =>
    message(`${done} of ${total}`, `${done} de ${total}`),
  keepUsing: message(
    "You can close this window and keep using Vee.",
    "Pode fechar esta janela e continuar usando o Vee.",
  ),
  openAgain: message("Open again", "Abrir de novo"),
  cancel: message("Cancel", "Cancelar"),
  update: message("Update now", "Atualizar agora"),
  disconnect: message("Disconnect", "Desconectar"),
  auto: message("Keep up to date by itself", "Manter em dia sozinho"),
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
    message(`Disconnect ${name}`, `Desconectar ${name}`),
  disconnectQuestion: message(
    "Your titles stay in Vee, but stop being updated. The saved access is deleted.",
    "Seus títulos continuam no Vee, mas param de atualizar. O acesso salvo é apagado.",
  ),
};
