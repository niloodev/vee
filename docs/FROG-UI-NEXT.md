# Pendências abertas para o frog-ui

O que o Vee acha que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até sair numa versão do pacote no npm (decisão #82); quando sai e o Vee adota, vai para `docs/FROG-UI.md`, com uma linha. Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 54 | `ImageCropper` | O `controlRef` dizer se dá para ajustar agora: com o recorte aberto, "Ajustar imagem" fica no menu e não faz nada | Sem contorno | `ImagePicker` |
| 53 | `ContextMenu`, `DropdownMenu` | Um submenu de escolha única devia começar no item marcado: com nota 4, a seta direita foca "5 de 5", e um Enter apressado muda a nota. E aceitar `single` no próprio `submenu`: hoje só um `heading` faz isso, e ele repete o nome da entrada | Sem contorno | "Sua nota" e "Ordenar por" |
| 52 | `Rating` | Com `step={0.5}`, cada metade tem 13 x 24 px no mouse; o mínimo da WCAG 2.5.8 é 24 x 24 (só no toque ela cresce) | Sem contorno: o teclado alcança todas, e o menu do item tem a mesma nota em linhas | Editor, filtro, tela do item |
| 51 | `FeaturedCard` | O véu fica transparente no canto do `action`: sobre uma imagem clara, um botão sem fundo some (1,04:1), e o `caption` fica em 4,1:1. Falta um fundo mínimo no topo. E a margem do `action` só vale para um `IconButton` filho direto: junto de outro botão, ele fica 8 px mais longe da borda | `IconButton` com `outline` nas reticências do destaque | Destaque |
| 50 | `Rating` | Com `showValue`, a nota em meia estrela sai sempre com ponto ("3.5/5"): falta escrever o número no idioma, como o `scoreLabel` já faz para o leitor de tela | Sem contorno: em pt-BR aparece "3.5/5", ao lado do aviso "Nota: 3,5 de 5" e da média "3,0" | Editor, tela do item, filtro, cartões, lista |

Da #35 à #49 saíram na 0.5.0 (decisão #114).
