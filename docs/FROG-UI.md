# Pendências para o frog-ui

O que a migração do Vee achou que falta ou não serve no design system. O repositório do frog-ui é cuidado por outro agente e o Vee não mexe nele (decisão #69): cada item fica aqui até ser resolvido lá e trazido com `npm run sync:frog`. Mais novo primeiro.

| # | Peça | O que falta | Como o Vee contorna hoje | Onde no Vee |
|---|---|---|---|---|
| 10 | `ProgressBar` | Um modo "total desconhecido" parado (como uma série ainda em andamento), diferente do indeterminado de "carregando", que anima sem parar | Sem barra: título e "em andamento" em texto | `ProgressPanel` |
| 9 | `Tag` | O × da tag realçada (repetida, em vermelho) quase some sobre o vermelho | Nada | `GenreInput` |
| 8 | `Rating` | Estrelas vazias do modo editável (#3a414d) com cerca de 1,8:1 sobre o card, abaixo dos 3:1 de gráficos (WCAG 1.4.11) | Nada | Notas do editor, do detalhe e do filtro |
| 7 | `Rating` | Rótulo visível no padrão dos campos (como `label` dos outros campos); hoje o nome é só para leitor de tela | `Text` do pacote acima das estrelas, escondido do leitor de tela | `ItemEditor`, `DetailPanel` |
| 6 | `Tag` ou `SegmentedControl` | Etiquetas que ligam e desligam, várias ao mesmo tempo (filtro de gêneros); `SegmentedControl variant="chips"` escolhe uma só | `Chip` próprio do Vee, até a F4 decidir | `FilterPanel` |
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
