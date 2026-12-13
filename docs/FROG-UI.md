# Pendências para o frog-ui

O que a migração do Vee achou que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até ser resolvido lá e trazido com `npm run sync:frog`. Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 25 | `Button`, `Select` e os campos | A borda de tecla dos controles elevados (3px embaixo) ocupa espaço no layout, e a dos poços (`Input`, `SearchField`, `SegmentedControl`) não: lado a lado com `items-center`, os poços descem 1,5px. Duas saídas: a borda ser só visual (sombra, fora do layout) ou entrar na altura do controle, igual para todos | Barras com `items-start`, que alinham a face de todos pelo topo | Barra da biblioteca |
| 24 | `SegmentedControl` | Dica visível (tooltip) nos itens `iconOnly` | Nada: o nome acessível continua, a dica visual sumiu | Grade ou lista na barra |
| 23 | `PosterCard` ou peça de capa | Uma capa com iniciais e brilho fora do cartão, para o pôster da tela do item sem imagem | Fundo liso `bg-surface-well` com as iniciais | `DetailPoster` |
| 21 | `FeaturedCard` | Véu sob o texto quando há imagem: hoje o texto sobre a capa fica entre 2,5:1 e 2,9:1 | O destaque fica sem a capa de fundo (iniciais do pacote) até o véu chegar | Painel |
| 20 | `DataTable` | Coluna que encolhe ou quebra a linha: hoje as células não passam de `max-content` e um título longo empurra as outras para fora | O título tem largura máxima e `title` com o nome inteiro | `ItemList` |
| 19 | `DataTable` | Abrir uma linha pelo clique nela (hoje só um botão dentro da célula) e uma marca de cor por linha | O título é um botão na primeira coluna; a cor do jogo é uma faixa desenhada na célula | `ItemList` |
| 18 | `FeaturedCard` | Abrir pelo cartão inteiro (`onSelect` ou `href`), como o `PosterCard` | Botão "Abrir" visível dentro do cartão | `FeaturedCard` |
| 17 | `PosterCard`, `FeaturedCard` | Uma cor própria para a borda, além dos tons (a cor do jogo, decisão #52) | `itemBorder` passa a cor por `style` e `className` | Cartões |
| 16 | `UserMenu` | O anel de foco dos itens do menu é cinza e fino; na lateral, ele vem na cor do destaque | Nada | Menu do perfil |
| 15 | `EmptyState` | Um `tone` (perigo, aviso) para um vazio que é um erro; hoje a arte sai em `--frog-text-dim` | O ícone recebe `text-red` direto, e o título diz que é um erro | `LoadError` |
| 14 | `Tooltip` | Quando o conteúdo é igual ao nome do botão, o leitor de tela ouve o nome duas vezes; o tooltip não deveria descrever o que já é o nome | Mantido nos botões só com ícone, pela ajuda visual | Pôster |
| 13 | `ImageCropper` | Ajustar o corte de uma imagem que já veio pronta (`src`, inclusive `data:`); hoje só dá para trocar ou remover | Nada: imagem salva, colada ou vinda da busca não se recorta de novo | `ImagePicker` |
| 12 | `ImageCropper` | Um tamanho compacto (avatar, ícone), a área vazia na proporção pedida (hoje sempre paisagem) e lugar para uma ação a mais dentro da barra | `isCompact` do `ImagePicker` limita a 14rem; a ação extra (buscar) fica embaixo | `ImagePicker` |
| 11 | `Dialog` | Devolver o foco a quem abriu também quando o diálogo sai da página aberto, sem passar pelo `close()`; e o foco inicial ir para o primeiro controle, não para o corpo rolável | `useReturnFocus` (`shared/hooks`) no hook de todo diálogo montado por condição | `ItemEditor`, `AccountModal`, `CoverSearch`, `ImportDialog`, `InstalledGames`, `LaunchDialog` |
| 10 | `ProgressBar` | Um modo "total desconhecido" parado (como uma série ainda em andamento), diferente do indeterminado de "carregando", que anima sem parar | Sem barra: título e "em andamento" em texto | `ProgressPanel` |
| 9 | `Tag` | O × da tag realçada (repetida, em vermelho) quase some sobre o vermelho | Nada | `GenreInput` |
| 8 | `Rating` | Estrelas vazias do modo editável (#3a414d) com cerca de 1,8:1 sobre o card, abaixo dos 3:1 de gráficos (WCAG 1.4.11) | Nada | Notas do editor, do detalhe e do filtro |
| 7 | `Rating` | Rótulo visível no padrão dos campos (como `label` dos outros campos); hoje o nome é só para leitor de tela | `Text` do pacote acima das estrelas, escondido do leitor de tela | `ItemEditor`, `DetailPanel`, filtros |
| 5 | `ColorPicker` | Nome para cada amostra (`swatches` com `{ value, label }`): hoje o leitor de tela lê o código, como "#a06bff", e não "Roxo" | Nada; o Vee tinha os nomes e os perdeu | `ColorField` (Tema, cor do jogo) |
| 4 | `TagInput` | Sugestões para adicionar com um toque (prop `suggestions`), como os gêneros sugeridos, anunciadas como as tags digitadas (hoje uma sugestão adicionada por fora não passa pelo `addedLabel`) | `GenreInput` (`library/molecules`): o `TagInput` do pacote com botões de sugestão | `ItemEditor` |
| 3 | `Rating` | Voltar a "sem nota" (zero) escolhendo a nota atual de novo, como uma prop `clearable` | `RatingField`: botão "Limpar nota" ao lado das estrelas, sempre no lugar e desativado sem nota | `ItemEditor`, `DetailPanel`, `FilterPanel` ("Qualquer nota") |
| 2 | `Switch` | Com `description`, o nome acessível vira título e descrição colados ("Add sample titlesAdd the..."), porque a descrição fica dentro do `<label>`. O nome devia ser só o título (`aria-labelledby` num `span` do título), e a descrição continuar no `aria-describedby` | Usa `description` normalmente; os testes aceitam o nome com ou sem a descrição | `McpTab`, `WelcomeProfile` |
| 1 | `data-accent="custom"` | O `--frog-accent-on` troca de claro para escuro em Y = 0.18; cores com Y entre 0.18 e 0.193 ficam entre 4.26 e 4.5:1. Limiar perto de 0.19, ou preto em 0 | Nada; aparece só com cor própria nessa faixa | Botões primários, seletor de domínio, realce da lateral |

## Mudanças deixadas na pasta do frog-ui

Antes da decisão #69, a migração alterou estes arquivos na pasta de trabalho do frog-ui, sem commit. Estão lá para o dono ou o outro agente decidirem se ficam:

| Arquivos | Mudança | Pendência |
|---|---|---|
| `src/components/atoms/Switch/Switch.tsx`, `Switch.test.tsx` | Nome acessível só do título (item 2) | Falta registro no CHANGELOG |
| `src/components/atoms/Rating/Rating.tsx`, `Rating.types.ts`, `Rating.test.tsx` | Prop `clearable` (item 3) | Falta story, HANDBOOK e CHANGELOG. O Vee não usa |

O pacote em `vendor/` foi gerado com essas mudanças. O Vee não depende delas: funciona igual com ou sem.
