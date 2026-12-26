import { message } from "@/shared/i18n";

export const messages = {
  dialog: (service: string) =>
    message(`Bring in from ${service}`, `Trazer do serviço: ${service}`),
  about: message(
    "The chosen titles go to your library with their progress. The ones already there are linked and keep what you wrote. Your library is backed up first.",
    "Os marcados vão para a biblioteca com o progresso. Os que já estão lá são ligados e mantêm o que você escreveu. Um backup é feito antes.",
  ),
  later: message(
    "From here on, new titles come in by themselves.",
    "Daqui em diante, os títulos novos entram sozinhos.",
  ),
  caption: message("Titles found", "Títulos encontrados"),
  title: message("Title", "Título"),
  kind: message("What it is", "O que é"),
  place: message("In Vee", "No Vee"),
  linked: message("Already there", "Já está lá"),
  fresh: message("New", "Novo"),
  cancel: message("Not now", "Agora não"),
  import: (count: number) =>
    count === 0
      ? message("Go on with none", "Seguir sem nenhum")
      : message(`Bring in ${count}`, `Trazer ${count}`),
  nothing: message("Nothing new to bring in", "Nada novo para trazer"),
  selectAll: message("Choose every title in sight", "Marcar todos à vista"),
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
