import { message } from "@/shared/i18n";

export const messages = {
  dialog: message("Crop image", "Recortar imagem"),
  frame: message(
    "Crop area. Arrow keys move, plus and minus zoom",
    "Área do recorte. Setas movem, mais e menos dão zoom",
  ),
  hint: message(
    "Drag to position the image",
    "Arraste para posicionar a imagem",
  ),
  zoom: message("Zoom", "Zoom"),
  cancel: message("Cancel", "Cancelar"),
  use: message("Use image", "Usar imagem"),
  notRead: message(
    "Could not read this image",
    "Não foi possível ler esta imagem",
  ),
};
