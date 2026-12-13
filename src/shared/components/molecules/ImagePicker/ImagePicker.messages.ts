import { message } from "@/shared/i18n";

export const messages = {
  prompt: message("Drop a picture here", "Solte uma imagem aqui"),
  details: message(
    "or press to choose, or paste with Ctrl+V",
    "ou aperte para escolher, ou cole com Ctrl+V",
  ),
  stage: message(
    "Picture. Arrow keys move it, plus and minus zoom, R turns, Escape cancels",
    "Imagem. As setas movem, mais e menos aproximam, R gira, Esc cancela",
  ),
  zoom: message("Zoom", "Zoom"),
  turn: message("Turn to the right", "Girar para a direita"),
  done: message("Use it", "Usar"),
  cancel: message("Cancel", "Cancelar"),
  adjust: message("Adjust", "Ajustar"),
  change: message("Change", "Trocar"),
  remove: message("Remove", "Remover"),
  result: message("Chosen picture", "Imagem escolhida"),
  wrongType: message("Choose an image file", "Escolha um arquivo de imagem"),
  tooLarge: (size: string) =>
    message(`Choose one up to ${size}`, `Escolha uma de até ${size}`),
  broken: message(
    "That picture does not open. Try another",
    "Essa imagem não abre. Tente outra",
  ),
  tooLargeShort: message(
    "That picture is too large. Choose one up to 20 MB",
    "Essa imagem é grande demais. Escolha uma de até 20 MB",
  ),
  noImage: message("There is no image to paste", "Não há imagem para colar"),
};
