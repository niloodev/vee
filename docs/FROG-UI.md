# Pendências para o frog-ui

O que a migração do Vee acha que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até sair numa versão do pacote no npm (decisão #82). Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 27 | `PosterCard`, `FeaturedCard` | `color` vence o `tone` também no texto e no ícone do tipo ("NATIVO" na cor do jogo); a cor do jogo devia ficar só na borda e na luz, e o tipo seguir o `tone` | Aceito por enquanto: o tipo continua escrito (decisão #83) | Grade, destaques |
| 26 | `Rating` | `clearable` só zera com clique: no WebView2, Espaço na estrela marcada não gera clique, e Delete ou Backspace não fazem nada. Zerar pelo teclado e anunciar "sem nota", e um texto de vazio quando o valor é 0 | `RatingField` (`library/molecules`): `Rating clearable` com o botão "Limpar nota" ao lado | Editor, tela do item, filtro |

As 25 primeiras saíram nas versões 0.2.0 e 0.3.0 e foram adotadas na F6 (decisão #83).
