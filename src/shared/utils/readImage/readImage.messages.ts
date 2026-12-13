import { message } from "@/shared/i18n";

import { MAX_IMAGE_SIZE_LABEL } from "./readImage.constants";

export const imageMessages = {
  broken: message(
    "That picture does not open. Try another",
    "Essa imagem não abre. Tente outra",
  ),
  tooLarge: message(
    `That picture is too large. Choose one up to ${MAX_IMAGE_SIZE_LABEL}`,
    `Essa imagem é grande demais. Escolha uma de até ${MAX_IMAGE_SIZE_LABEL}`,
  ),
};
