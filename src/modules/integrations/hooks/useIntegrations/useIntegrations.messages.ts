import { message } from "@/shared/i18n";

export const messages = {
  imported: (count: number) =>
    count === 0
      ? message(
          "Nothing was brought in. New titles will come by themselves",
          "Nada foi trazido. Os títulos novos entram sozinhos",
        )
      : count === 1
        ? message("1 title is in your library", "1 título na sua biblioteca")
        : message(
            `${count} titles are in your library`,
            `${count} títulos na sua biblioteca`,
          ),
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
