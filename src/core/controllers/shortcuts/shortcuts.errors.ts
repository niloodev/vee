import { message } from "@/shared/i18n";

export const shortcutErrors = {
  notRead: message(
    "Could not see which shortcuts this game has. Try again",
    "Não deu para ver os atalhos deste jogo. Tente de novo",
  ),
  notSaved: message(
    "Windows did not let Vee create the shortcut. Check the free space and try again",
    "O Windows não deixou criar o atalho. Confira o espaço livre e tente de novo",
  ),
  notRemoved: message(
    "Windows did not let Vee remove the shortcut. Delete it by hand",
    "O Windows não deixou apagar o atalho. Apague à mão",
  ),
  unsupported: message(
    "This game cannot have a shortcut. Check its icon in Edit",
    "Este jogo não pode ter um atalho. Confira o ícone em Editar",
  ),
};
