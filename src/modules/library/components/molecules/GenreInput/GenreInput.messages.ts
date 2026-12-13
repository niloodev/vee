import { message } from "@/shared/i18n";

export const messages = {
  suggested: message("Suggested", "Sugestões"),
  add: (genre: string) => message(`Add ${genre}`, `Adicionar ${genre}`),
  tooLong: (max: number) =>
    message(
      `Keep each genre under ${max} characters`,
      `Cada gênero cabe em ${max} caracteres`,
    ),
  full: (max: number) => message(`Up to ${max} genres`, `Até ${max} gêneros`),
};
