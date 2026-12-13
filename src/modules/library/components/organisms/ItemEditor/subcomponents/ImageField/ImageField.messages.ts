import { message } from "@/shared/i18n";

export const messages = {
  uploadShort: message("Upload", "Escolher"),
  upload: (label: string) => message(`Upload ${label}`, `Escolher ${label}`),
  crop: (label: string) => message(`Crop ${label}`, `Recortar ${label}`),
  noImage: message("There is no image to paste", "Não há imagem para colar"),
  removeLabel: (label: string) =>
    message(`Remove ${label}`, `Remover ${label}`),
  remove: message("Remove", "Remover"),
};
