# Pendências abertas para o frog-ui

O que o Vee acha que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até sair numa versão do pacote no npm (decisão #82); quando sai e o Vee adota, vai para `docs/FROG-UI.md`, com uma linha. Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 49 | `Terminal` | O nome do campo sai em inglês ("... command"), sem uma prop para traduzir | Sem contorno | `Shell` do site |
| 48 | `GridBackground` | Com `drift`, a grade gasta cerca de um núcleo inteiro do processador enquanto está à vista (medido no site do Vee; sem `drift`, uns 5%) | Sem `drift` | `Page` do site |
| 47 | `FeaturedCard` | `kind` e `caption` longos não cortam: ocupam várias linhas e encostam no `action`. Falta cortar com reticências | Sem contorno: a plataforma vai no `caption`, e as comuns são curtas | Destaque dos jogos |
| 46 | `List` | Falta um marcador numerado que gere `<ol>`: `marker` só tem `caret`, `dot` e `none` | `marker="none"` com o número num `span` ao lado do texto | `KeyDialog` |
| 45 | `DataTable` | Com `pageSize`, os botões de página ficam em inglês: `labels.pagination` só dá o nome do grupo. Faltam `previousLabel`, `nextLabel`, `pageLabel` e `placeLabel` da `Pagination` nos `labels` | Sem contorno (só aparece com mais de 50 títulos) | `ImportPreview` |
| 44 | `DataTable` | Com `virtual`, a última linha é 1 px mais baixa que as outras e a conta de `useVirtualRows` diz que ela não está à vista: o rodapé conta uma a menos e o Tab na última linha volta para a primeira, sem saída | `pageSize` no lugar de `virtual` | `ImportPreview` |
| 43 | `ImageCropper` | Abrir o ajuste de fora, como a `ref` já faz com a escolha do arquivo | O menu do campo não tem "Ajustar", só o botão da barra | `ImagePicker` |
| 42 | `ContextMenu` | Devolver o foco com `preventScroll`: num cartão com o título abaixo da dobra, o Esc rola a página | Sem contorno | Cartões |
| 41 | `ContextMenu`, `DropdownMenu` | O painel fixar `text-align: start`: dentro de uma coluna alinhada à direita, o título de grupo sai à direita | `text-start` em volta do botão na lista | `ItemList` |
| 40 | `ContextMenu`, `DropdownMenu` | Um menu mais alto que o espaço acima e abaixo do ponteiro deslizar até caber, em vez de rolar por dentro (no meio de uma janela de 720 px, "Excluir" fica quase escondido) | Sem contorno | Menu do item |
| 39 | `MenuEntry` | Submenu, para caber a nota no menu do item e a ordenação no da biblioteca sem alongar a lista | Ordenação solta no menu; nota só na tela do item e no editor | Menus da biblioteca |
| 38 | `PosterCard` | Um lugar para uma ação acima da área clicável, como o `action` do `FeaturedCard`; e, no `FeaturedCard`, manter as iniciais gigantes quando a ação é só um botão pequeno | No `ItemCard`, só o botão sobe, com `relative z-[1]` em volta dele (no rodapé inteiro, ele deixaria de abrir o item); no destaque, o botão fica no corpo do cartão | Cartões |
| 37 | `ContextMenu` | `items` e `label` como função do alvo, com a opção de não abrir (alvo num diálogo que está dentro da área); e, no toque, só a área mais interna abrir (hoje cada área conta o tempo sozinha) | A `MenuArea` escolhe o menu antes de o pacote abrir e segura o `pointerdown` do toque | `MenuArea` |
| 36 | `Rating` | Com `clearable`, nada diz como zerar: a prévia sobre a estrela marcada fica igual a "sem nota", e o teclado e o leitor de tela não ouvem que Delete ou Backspace zeram. Um `clearLabel` mostrado no hover e ligado ao grupo (ou `aria-keyshortcuts`) | O `RatingField` escreve o valor ao lado (`showValue`) e liga ao grupo um `VisuallyHidden` com as teclas (`aria-describedby`) | Editor, tela do item, filtro |
| 35 | `Icon`, `Tooltip` | Um glifo de restaurar janela (dois quadrados, como no Windows); e um `Tooltip` que não acrescente irmão ao botão, para servir no grupo de botões do `Topbar flush` (o balão vira o último filho e o fechar perde o vermelho) | `CopyIcon`, que lê como "copiar", sem dica ao passar o ponteiro | Barra de título |

Da #26 à #34 saíram na 0.4.0 (decisão #88).
