import { message } from "@/shared/i18n";

export const messages = {
  choosePicture: message("Choose a picture", "Escolher imagem"),
  changePicture: message("Change the picture", "Trocar imagem"),
  adjustPicture: message("Adjust the picture", "Ajustar imagem"),
  removePicture: message("Remove the picture", "Remover imagem"),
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
  adjust: message("Adjust", "Ajustar"),
  change: message("Change", "Trocar"),
  remove: message("Remove", "Remover"),
  result: message("Chosen picture", "Imagem escolhida"),
  wrongType: message("Choose an image file", "Escolha um arquivo de imagem"),
  tooLarge: (size: string) =>
    message(`Choose one up to ${size}`, `Escolha uma de até ${size}`),
  unreachable: message(
    "This picture cannot be adjusted. Press Change to pick the file",
    "Não dá para ajustar esta imagem. Use Trocar para escolher o arquivo",
  ),
  release: message("Release to use it", "Solte para usar"),
  noImage: message("There is no image to paste", "Não há imagem para colar"),
};
