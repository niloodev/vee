import { message } from "@/shared/i18n";

export const messages = {
  dialog: (service: string) =>
    message(`Bring in titles: ${service}`, `Trazer títulos: ${service}`),
  about: message(
    "The chosen titles go to your library with their progress. The ones already there start to update and keep what you wrote. Your library is backed up first.",
    "Os marcados vão para a biblioteca com o progresso. Os que já estão lá passam a atualizar e mantêm o que você escreveu. Um backup é feito antes.",
  ),
  newOnes: (isAuto: boolean) =>
    isAuto
      ? message(
          "New titles will come in by themselves.",
          "Os títulos novos entram sozinhos.",
        )
      : message(
          "New titles will come in when you update.",
          "Os títulos novos entram quando você atualizar.",
        ),
  later: message(
    "What you leave unmarked stays out, and you can choose again in Settings.",
    "O que ficar desmarcado não entra, e dá para escolher de novo nas Configurações.",
  ),
  caption: message("Titles found", "Títulos encontrados"),
  title: message("Title", "Título"),
  kind: message("What it is", "O que é"),
  place: message("In Vee", "No Vee"),
  linked: message("Already there", "Já está lá"),
  leftOut: message("Left out", "Deixado de fora"),
  fresh: message("New", "Novo"),
  cancel: message("Not now", "Agora não"),
  close: message("Close", "Fechar"),
  none: message("Continue without any", "Seguir sem nenhum"),
  import: (count: number) =>
    count === 0
      ? message("Bring in", "Trazer")
      : count === 1
        ? message("Bring in 1 title", "Trazer 1 título")
        : message(`Bring in ${count} titles`, `Trazer ${count} títulos`),
  finish: message("Done", "Concluir"),
  nothing: message("Nothing to bring in yet", "Nada para trazer ainda"),
  selectAll: message("Choose this page", "Marcar esta página"),
  pagination: message("Pages of titles", "Páginas de títulos"),
  selectRow: (name: string) => message(`Choose ${name}`, `Marcar ${name}`),
  selected: (count: number) =>
    message(`${count} chosen`, count === 1 ? "1 marcado" : `${count} marcados`),
  clear: message("Clear", "Desmarcar"),
  selectEvery: (total: number) =>
    message(`Choose all ${total}`, `Marcar todos os ${total}`),
  count: (total: number) =>
    message(
      total === 1 ? "1 title" : `${total} titles`,
      total === 1 ? "1 título" : `${total} títulos`,
    ),
  range: (first: number, last: number, total: number) =>
    message(
      `${first} to ${last} of ${total}`,
      `${first} a ${last} de ${total}`,
    ),
};
