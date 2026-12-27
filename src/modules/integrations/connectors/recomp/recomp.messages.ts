import { stateLabel } from "@/modules/integrations/connectors/games";
import { message } from "@/shared/i18n";

export const messages = {
  about: message(
    "Your console games running natively, with the hours and the last time you played. Descriptions come in English.",
    "Seus jogos de console rodando direto no PC, com as horas e a última vez que jogou. As descrições vêm em inglês.",
  ),
  connect: message("Connect RecompLauncher", "Conectar o RecompLauncher"),
  waiting: message(
    "Looking for RecompLauncher on this computer.",
    "Procurando o RecompLauncher neste computador.",
  ),
  open: message("Open in RecompLauncher", "Abrir no RecompLauncher"),
  /** Two ports of the same game have the same name: the project tells them apart. */
  state: (project: string, isInstalled: boolean, minutes: number) => {
    const state = stateLabel(isInstalled, minutes);
    if (project === "") return state;
    return message(
      `${project} · ${state.en}`,
      `${project} · ${state["pt-BR"]}`,
    );
  },
};
