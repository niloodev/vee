import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

const titles = (count: number) =>
  message(
    `${count} ${count === 1 ? "title" : "titles"}`,
    `${count} ${count === 1 ? "título" : "títulos"}`,
  );

const games = (count: number) =>
  message(
    `${count} ${count === 1 ? "game" : "games"}`,
    `${count} ${count === 1 ? "jogo" : "jogos"}`,
  );

export const messages = {
  dialog: message("Restore a backup", "Restaurar um backup"),
  about: message(
    "Choose a backup to see what it has. Nothing changes before you confirm.",
    "Escolha um backup para ver o que ele tem. Nada muda antes de você confirmar.",
  ),
  caption: message("Backups found", "Backups encontrados"),
  when: message("Date", "Data"),
  origin: message("From", "Origem"),
  size: message("Size", "Tamanho"),
  thisComputer: message("This computer", "Este computador"),
  folder: message("Folder", "Pasta"),
  file: message("File", "Arquivo"),
  ownCopy: (where: Message) =>
    message(`${where.en}, this computer`, `${where["pt-BR"]}, este computador`),
  copyOf: (where: Message, computer: string) =>
    message(`${where.en}, ${computer}`, `${where["pt-BR"]}, ${computer}`),
  loading: message("Looking for backups", "Procurando backups"),
  checking: message("Checking this backup…", "Conferindo este backup…"),
  none: message("No backups here yet", "Nenhum backup por aqui"),
  noneHint: message(
    "Look for the “Vee backups” folder in your OneDrive, Google Drive or Dropbox, and choose the newest .db file",
    "Procure a pasta “Vee backups” no seu OneDrive, Google Drive ou Dropbox e escolha o arquivo .db mais novo",
  ),
  folderGone: message(
    "The backup folder cannot be seen right now, so its backups are not in the list",
    "Não dá para ver a pasta de backup agora, então os backups dela não estão na lista",
  ),
  chooseFile: message("Choose a file", "Escolher um arquivo"),
  close: message("Close", "Fechar"),
  confirmDialog: message("Restore this backup?", "Restaurar este backup?"),
  confirm: message("Restore", "Restaurar"),
  contents: (media: number, played: number) => {
    const all = titles(media);
    const these = games(played);
    return message(
      `${all.en} and ${these.en}`,
      `${all["pt-BR"]} e ${these["pt-BR"]}`,
    );
  },
  now: message("What you have now", "O que você tem agora"),
  replaces: message(
    "It takes the place of the library, the profile and the settings you have now. What is here today becomes a backup on this computer, so you can go back.",
    "Ele entra no lugar da biblioteca, do perfil e das configurações de agora. O que existe hoje vira um backup neste computador, então dá para voltar atrás.",
  ),
  brings: message(
    "It brings the library, the profile and the settings of that day.",
    "Ele traz a biblioteca, o perfil e as configurações daquele dia.",
  ),
  fromOutside: message(
    "Connected accounts may ask you to connect again, and games may ask before they open.",
    "As contas conectadas podem pedir para conectar de novo, e os jogos podem perguntar antes de abrir.",
  ),
};
