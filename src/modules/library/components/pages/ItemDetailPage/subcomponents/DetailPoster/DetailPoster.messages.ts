import { message } from "@/shared/i18n";

export const messages = {
  changeShort: message("Change", "Trocar"),
  uploadShort: message("Upload", "Escolher"),
  alt: (title: string) => message(`Cover of ${title}`, `Capa de ${title}`),
  change: message("Change cover", "Trocar capa"),
  upload: message("Upload cover", "Escolher capa"),
  remove: message("Remove cover", "Remover capa"),
  cover: message("Cover", "Capa"),
  done: message("Done", "Pronto"),
};
