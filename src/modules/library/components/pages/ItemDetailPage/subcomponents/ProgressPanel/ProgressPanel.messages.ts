import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

const capitalized = (word: string) => word[0].toUpperCase() + word.slice(1);

const nounMessages = (en: string, ptBR: string) => ({
  heading: message(`${capitalized(en)}s`, `${capitalized(ptBR)}s`),
  nowOn: (position: number) =>
    message(`Now on ${en} ${position}`, `Agora no ${ptBR} ${position}`),
  finish: (position: number) =>
    message(`Finish ${en} ${position}`, `Concluir ${ptBR} ${position}`),
  setLength: message(
    `Set the length of each ${en} in Edit to count your hours.`,
    `Defina a duração de cada ${ptBR} em Editar para contar suas horas.`,
  ),
});

export const EPISODE = nounMessages("episode", "episódio");
export const VIDEO = nounMessages("video", "vídeo");

export const messages = {
  progress: message("Progress", "Progresso"),
  restore: message(
    "Restore this title to track its progress.",
    "Restaure este título para acompanhar o progresso.",
  ),
  markWatched: message("Mark as watched", "Já assisti"),
  allFinished: message("All finished", "Tudo concluído"),
  backOne: message("Back one", "Voltar um"),
  moveByMinutes: message("Move by minutes", "Mover por minutos"),
  runtime: message("Runtime", "Duração"),
  left: (count: number, unit: Message) =>
    message(
      `${count} ${unit.en} left`,
      `${count === 1 ? "Falta" : "Faltam"} ${count} ${unit["pt-BR"]}`,
    ),
  noRuntime: (value: number, unit: Message) =>
    message(
      `${value} ${unit.en}, no runtime set`,
      `${value} ${unit["pt-BR"]}, sem duração`,
    ),
  ongoing: (value: number, unit: Message) =>
    message(
      `${value} ${unit.en}, ongoing`,
      `${value} ${unit["pt-BR"]}, em andamento`,
    ),
  position: (minute: number, duration: number) =>
    message(`${minute} of ${duration} min`, `${minute} de ${duration} min`),
  minutesIn: (minute: number) =>
    message(`${minute} min in`, `aos ${minute} min`),
};
