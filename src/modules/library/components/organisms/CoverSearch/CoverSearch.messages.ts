import { message } from "@/shared/i18n";

export const messages = {
  dialogs: {
    cover: message("Search covers", "Buscar capas"),
    banner: message("Search wide covers", "Buscar capas horizontais"),
    icon: message("Search icons", "Buscar ícones"),
  },
  title: message("Title", "Título"),
  loading: message("Loading…", "Carregando…"),
  search: message("Search", "Buscar"),
  privacy: (source: string) =>
    message(
      `Only this title is sent to ${source}, and only when you search. The image you pick is saved on this machine.`,
      `Só o título vai para ${source}, ao buscar. A imagem fica neste computador.`,
    ),
  none: message("Nothing found", "Nada encontrado"),
  noneHint: message(
    "Try the original title, or a shorter one.",
    "Tente o título original ou um mais curto.",
  ),
  waiting: (sources: string) =>
    message(
      `For more results, add your ${sources} key in Settings, Integrations.`,
      `Mais resultados com a chave do ${sources} (Configurações, Integrações).`,
    ),
  google: message("Search on Google", "Buscar no Google"),
  googleHint: message(
    "Opens your browser. Copy an image there and paste it here with Ctrl+V.",
    "Abre o navegador. Copie uma imagem lá e cole aqui com Ctrl+V.",
  ),
  noImage: message(
    "There is no image to paste. In the browser, use Copy image",
    "Nenhuma imagem copiada. Use Copiar imagem no navegador",
  ),
  credits: message(
    "Series images from TVmaze, under CC BY-SA.",
    "Imagens de séries do TVmaze, sob CC BY-SA.",
  ),
  count: (count: number) =>
    message(
      `${count} ${count === 1 ? "image" : "images"} found`,
      `${count} ${count === 1 ? "imagem encontrada" : "imagens encontradas"}`,
    ),
  found: message("Images found", "Imagens encontradas"),
};
