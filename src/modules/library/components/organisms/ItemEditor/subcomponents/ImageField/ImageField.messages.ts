import { message } from "@/shared/i18n";

export const messages = {
  upload: (label: string) => message(`Upload ${label}`, `Escolher ${label}`),
  crop: (label: string) => message(`Crop ${label}`, `Recortar ${label}`),
  removeLabel: (label: string) =>
    message(`Remove ${label}`, `Remover ${label}`),
  remove: message("Remove", "Remover"),
};
