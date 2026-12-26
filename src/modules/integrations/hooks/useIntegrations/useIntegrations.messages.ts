import { message } from "@/shared/i18n";

export const messages = {
  imported: (count: number) =>
    count === 0
      ? message("Nothing was brought in", "Nada foi trazido")
      : count === 1
        ? message("1 title brought in", "1 título trazido")
        : message(`${count} titles brought in`, `${count} títulos trazidos`),
  updated: (count: number) =>
    count === 0
      ? message("Everything is up to date", "Tudo em dia")
      : count === 1
        ? message("1 title updated", "1 título atualizado")
        : message(`${count} titles updated`, `${count} títulos atualizados`),
  notAll: (count: number) =>
    count === 1
      ? message(
          "1 title could not be saved. Choose again to try once more",
          "1 título não foi salvo. Escolha de novo para tentar outra vez",
        )
      : message(
          `${count} titles could not be saved. Choose again to try once more`,
          `${count} títulos não foram salvos. Escolha de novo para tentar outra vez`,
        ),
};
