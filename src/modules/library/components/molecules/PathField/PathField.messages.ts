import { message } from "@/shared/i18n";

export const messages = {
  browse: message("Browse", "Procurar"),
  browseFor: (label: string) =>
    message(`Browse for ${label}`, `Procurar ${label}`),
};
