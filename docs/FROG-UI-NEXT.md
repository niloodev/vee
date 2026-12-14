# Pendências abertas para o frog-ui

O que o Vee acha que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até sair numa versão do pacote no npm (decisão #82); quando sai e o Vee adota, vai para `docs/FROG-UI.md`, com uma linha. Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 36 | `Rating` | Com `clearable`, nada diz como zerar: a prévia sobre a estrela marcada fica igual a "sem nota", e o teclado e o leitor de tela não ouvem que Delete ou Backspace zeram. Um `clearLabel` mostrado no hover e ligado ao grupo (ou `aria-keyshortcuts`) | O `RatingField` escreve o valor ao lado (`showValue`) e liga ao grupo um `VisuallyHidden` com as teclas (`aria-describedby`) | Editor, tela do item, filtro |
| 35 | `Icon`, `Tooltip` | Um glifo de restaurar janela (dois quadrados, como no Windows); e um `Tooltip` que não acrescente irmão ao botão, para servir no grupo de botões do `Topbar flush` (o balão vira o último filho e o fechar perde o vermelho) | `CopyIcon`, que lê como "copiar", sem dica ao passar o ponteiro | Barra de título |

Da #26 à #34 saíram na 0.4.0 (decisão #88).
