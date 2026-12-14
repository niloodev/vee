# Pendências para o frog-ui

O que a migração do Vee acha que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até sair numa versão do pacote no npm (decisão #82). Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 28 | `AppShell` (`Topbar`) | Repassar atributos para a barra de cima (como `data-tauri-drag-region`) e deixar os botões de janela no fim, colados à borda, para a barra servir de barra de título de uma janela sem moldura; com isso vem o atalho para pular a navegação | O Vee não usa o `AppShell`: `Titlebar` do pacote em cima e o `Sidebar` ao lado, montados no `ShellPage` | `ShellPage`, barra de título |
| 27 | `PosterCard`, `FeaturedCard` | `color` vence o `tone` também no texto e no ícone do tipo ("NATIVO" na cor do jogo); a cor do jogo devia ficar só na borda e na luz, e o tipo seguir o `tone`; uma cor escura deixa o texto do tipo abaixo de 4,5:1 | Aceito por enquanto: o tipo continua escrito, e o campo da cor do jogo avisa quando ela fica escura demais para texto (decisão #83) | Grade, destaques |
| 26 | `Rating` | `clearable` só zera com clique: no WebView2, Espaço na estrela marcada não gera clique, e Delete ou Backspace não fazem nada. Zerar pelo teclado e anunciar "sem nota", e um texto de vazio quando o valor é 0 | `RatingField` (`library/molecules`): `Rating clearable` com o botão "Limpar nota" ao lado | Editor, tela do item, filtro |

As pendências até a #25 saíram entre a 0.1.0 e a 0.3.0 e foram adotadas na F6 (decisão #83).
