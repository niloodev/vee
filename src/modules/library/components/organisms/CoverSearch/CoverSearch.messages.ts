import { message } from "@/shared/i18n";

export const messages = {
  coverDialog: message("Search covers", "Buscar capas"),
  iconDialog: message("Search icons", "Buscar ícones"),
  title: message("Title", "Título"),
  loading: message("Loading…", "Carregando…"),
  search: message("Search", "Buscar"),
  privacy: (source: string) =>
    message(
      `Only this title is sent to ${source}, and only when you search. The image you pick is saved on this machine.`,
      `Só este título vai para ${source}, e só ao buscar. A imagem escolhida fica neste computador.`,
    ),
  none: message("Nothing found", "Nada encontrado"),
  noneHint: message(
    "Try the original title, or a shorter one.",
    "Tente o título original ou um mais curto.",
  ),
  waiting: (sources: string) =>
    message(
      `For more results, add your ${sources} key in Settings, Covers.`,
      `Para mais resultados, coloque sua chave do ${sources} em Configurações, Capas.`,
    ),
  google: message("Search on Google", "Buscar no Google"),
  googleHint: message(
    "Opens your browser. Copy an image there and paste it here with Ctrl+V.",
    "Abre o navegador. Copie uma imagem lá e cole aqui com Ctrl+V.",
  ),
  noImage: message(
    "There is no image to paste. In the browser, use Copy image",
    "Não há imagem para colar. No navegador, use Copiar imagem",
  ),
  credits: message(
    "Series images from TVmaze, under CC BY-SA.",
    "Imagens de séries do TVmaze, sob CC BY-SA.",
  ),
  found: message("Images found", "Imagens encontradas"),
};
