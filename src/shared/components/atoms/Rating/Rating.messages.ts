import { message } from "@/shared/i18n";

export const messages = {
  rated: (value: number, max: number) =>
    message(`Rated ${value} out of ${max}`, `Nota ${value} de ${max}`),
  option: (value: number, max: number) =>
    message(`${value} of ${max}`, `${value} de ${max}`),
};
