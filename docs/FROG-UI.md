# Pendências resolvidas do frog-ui

O que o Vee pediu ao design system e já saiu numa versão do pacote no npm. Como uma pendência nasce e se resolve: `docs/FROG-UI-NEXT.md`.

| Pendências | Versão do pacote | Adotadas em |
|---|---|---|
| #1 a #25 | 0.1.0 a 0.3.0 | F6, Vee 1.2.0 (decisão #83) |
| #26 a #34 | 0.4.0 | depois da 1.2.0, em `[Unreleased]` (decisão #88) |

| # | Peça | O que faltava |
|---|---|---|
| 34 | `Rating` | Com `showLabel`, o rótulo desalinhava 7 px do rótulo de um `Field` ao lado |
| 33 | `ImageCropper` | Vazio, a dica ficava entre a área e os botões de `actions` |
| 32 | `ImageCropper` | No `size="sm"` estreito, o texto da área vazia passava da borda |
| 31 | `ColorPicker` | Um lugar para uma ação no fim do campo (`suffix`) |
| 30 | `Logo` | O `mark` não enchia o quadrado |
| 29 | `BootLog` | Dizer em que linha está (`onLine`), para acompanhar o progresso de fora |
| 28 | `AppShell`, `Titlebar` | Repassar atributos à barra (área de arrastar) e levar os botões da janela à borda (`flush`) |
| 27 | `PosterCard`, `FeaturedCard` | `color` pintava também o tipo do cartão |
| 26 | `Rating` | `clearable` não zerava pelo teclado nem anunciava "sem nota" |

O texto das pendências até a #25 está no histórico do git deste arquivo.
