import type { IGameItem } from "@/core/models/items";
import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const messages = {
  gone: message(
    "The game of this shortcut is not in the library anymore. Delete the shortcut, or unpin it from the taskbar.",
    "O jogo deste atalho não está mais na biblioteca. Apague o atalho ou desafixe da barra de tarefas.",
  ),
};

/** A followed game is one a connected service tells Vee about. */
export const refusals: Record<
  IGameItem["status"],
  (title: string, isFollowed: boolean) => Message
> = {
  installed: (title) =>
    message(
      `${title} has no launcher. Set one in Edit to play.`,
      `${title} está sem launcher. Defina um em Editar para jogar.`,
    ),
  uninstalled: (title, isFollowed) =>
    isFollowed
      ? message(
          `${title} is marked as not installed. Once you install it, Vee changes the status on the next update.`,
          `${title} está como não instalado. Depois de instalar, o Vee muda o estado na próxima atualização.`,
        )
      : message(
          `${title} is marked as not installed. Install it and change the status to play.`,
          `${title} está como não instalado. Instale e mude o estado para jogar.`,
        ),
  archived: (title) =>
    message(
      `${title} is archived. Restore it to play.`,
      `${title} está arquivado. Restaure para jogar.`,
    ),
};
