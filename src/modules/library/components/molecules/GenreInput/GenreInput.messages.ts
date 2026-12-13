import { message } from "@/shared/i18n";

export const messages = {
  suggested: message("Suggested", "Sugestões"),
  add: (genre: string) => message(`Add ${genre}`, `Adicionar ${genre}`),
  tooLong: (max: number) =>
    message(
      `Up to ${max} characters per genre`,
      `Até ${max} caracteres por gênero`,
    ),
  full: (max: number) => message(`Up to ${max} genres`, `Até ${max} gêneros`),
};
