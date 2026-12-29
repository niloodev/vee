# Pendências resolvidas do frog-ui

O que o Vee pediu ao design system e já saiu numa versão do pacote no npm. Como uma pendência nasce e se resolve: `docs/FROG-UI-NEXT.md`.

| Pendências | Versão do pacote | Adotadas em |
|---|---|---|
| #1 a #25 | 0.1.0 a 0.3.0 | F6, Vee 1.2.0 (decisão #83) |
| #26 a #34 | 0.4.0 | Vee 1.3.0 (decisão #88) |
| #35 a #49 | 0.5.0 | Próxima versão do Vee (decisão #114) |

| # | Peça | O que faltava |
|---|---|---|
| 49 | `Terminal` | Traduzir o nome do campo (`commandLabel`) |
| 48 | `GridBackground` | `drift` gastava cerca de um núcleo do processador. O site continua sem ele |
| 47 | `FeaturedCard` | `kind` e `caption` longos não cortavam |
| 46 | `List` | Marcador numerado com `<ol>` (`marker="number"`) |
| 45 | `DataTable` | Traduzir os botões de página (`labels`) |
| 44 | `DataTable` | Com `virtual`, a última linha não contava e o Tab não saía dela |
| 43 | `ImageCropper` | Abrir o ajuste de fora (`controlRef`) |
| 42 | `ContextMenu` | Devolver o foco sem rolar a página |
| 41 | `ContextMenu`, `DropdownMenu` | O texto do menu seguia o alinhamento de fora |
| 40 | `ContextMenu`, `DropdownMenu` | Menu alto deslizar até caber |
| 39 | `ContextMenu`, `DropdownMenu` | Submenu (`type: "submenu"`) |
| 38 | `PosterCard`, `FeaturedCard` | `action` no `PosterCard`; iniciais mantidas no destaque com um botão só de ícone |
| 37 | `ContextMenu` | `items` e `label` como função do alvo; no toque, só a área mais interna abrir |
| 36 | `Rating` | Dizer como zerar (`clearLabel`, `clearHint`); e a meia estrela (`step`), que chegou junto |
| 35 | `Icon`, `Tooltip` | `RestoreIcon`; dica nos botões da janela sem tirar o vermelho do fechar |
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
