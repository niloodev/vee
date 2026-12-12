# Design

Fonte: skill `vee-design` (tokens, componentes e protótipo clicável em `ui_kits/vee-app`). Aqui fica o que já está no código. Se divergirem, o código vale e a diferença vira pergunta.

## Tokens (`src/core/assets/styles`)

Camadas: paleta (`--vee-*`) > apelidos semânticos (`--surface-*`, `--text-*`, `--border-*`) > troca por domínio (`[data-domain]`) > utilitários do Tailwind (`theme.css`). Código novo usa só os utilitários; `Badge`, `ItemCard`, `FeaturedCard`, `StatTile` e `ProgressBar` ainda têm `var(--vee-*)`, hex ou `rgba` soltos.

| Uso | Utilitários |
|---|---|
| Superfícies, da base ao poço | `bg-background`, `bg-surface-card`, `bg-surface-raised`, `bg-surface-well` |
| Texto | `text-text-strong`, `-body`, `-dim`, `-faint` |
| Bordas | `border-border-default`, `border-border-strong` |
| Destaque do domínio atual | `accent`, `accent-bright`, `-dim`, `-deep`, `-glow`, `-on` (texto sobre o destaque) |
| Estados | componente `Badge` (a fonte é `Badge.constants.ts`). Não use os utilitários `status-*`: ninguém usa e divergem do `Badge` |
| Fontes | `font-mono` (Geist Mono: tudo), `font-pixel` (VT323: títulos, números grandes e rótulos) |
| Raios | `rounded-sm` 3px, `rounded-md` 5px, `rounded-lg` 8px |
| Movimento | `--vee-dur-fast` 110ms, `-med` 200ms, `-slow` 320ms, `--vee-ease-out`. Sem utilitário próprio: use `duration-(--vee-dur-med)`. O código atual usa `duration-200 ease-out` |

- Media é verde `#4ee98a`, Games é azul `#4d8bff`. Use `accent` para a troca por `data-domain` funcionar. `media` e `games` direto, só em cor de tipo e no seletor de domínio.
- O usuário pode trocar as duas cores: as variações saem de `--vee-media` e `--vee-games` por `color-mix`.
- Cores de tipo: Series verde, Film ciano, Podcast magenta, Video series âmbar, Native azul, Emulated âmbar (nos cards, hoje, todo jogo é azul).

**Fontes mudam de nome no protótipo:** lá, `--font-display` é VT323 (aqui, `font-pixel`), `--font-pixel` é Silkscreen e `--font-mono` é JetBrains Mono. Silkscreen e JetBrains Mono não existem no app.

## Protótipo > código

Caminhos relativos a `src/modules/<módulo>/components` (ou `src/shared/components`).

| Protótipo (`ui_kits/vee-app`) | Código | Estado |
|---|---|---|
| `BootScreen` | `shell/organisms/BootScreen` | pronto |
| `WelcomeModal` | `account/organisms/WelcomeModal` | pronto, sem o passo de pastas de jogos |
| `TitleBar` | `shell/molecules/Titlebar` | pronto |
| `Sidebar` | `shell/organisms/DashboardSide` | faltam as contagens por aba e a imagem do avatar |
| `LibraryScreen` | `shared/organisms/DashboardView` | só a aba Library; faltam busca, ordenação, filtros, lista, paginação e "Add title" |
| `SettingsModal` | `account/organisms/AccountModal` | sem a aba Games, a prévia de importar e exportar e o "Quick start" do MCP |
| `DetailScreen`, `ContentModal`, `TagInput` | não existe | etapa 2 |
| `CoverSearch` | não existe | sem etapa |

## Acessibilidade (WCAG 2.2 AA)

Regras para código novo:

- Tudo funciona por teclado, com foco visível. Botão só com ícone tem `aria-label`.
- Estado nunca só por cor: vem com texto ou ícone.
- Animação com `motion-safe:`. Dialog fecha com Esc, prende o foco e o devolve.
- Janela mínima de 1280 x 720; o texto precisa aguentar títulos longos.

Dívida: o `Dialog` ainda não prende nem devolve o foco, a navegação não marca o item atual (`aria-current`) e há movimento sem `motion-safe:`. Contraste sobre `surface-card`: `text-dim` tem 3.1:1 e `text-faint` 1.8:1, abaixo dos 4.5:1 exigidos. Não use os dois em informação necessária até a paleta ser ajustada.

A validação visual final é sempre do usuário.
