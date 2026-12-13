# Design

Fonte: skill `vee-design` (tokens, componentes e protótipo clicável em `ui_kits/vee-app`). Aqui fica o que já está no código. Se divergirem, o código vale e a diferença vira pergunta.

## Tokens (`src/core/assets/styles`)

Camadas: paleta (`--vee-*`) > apelidos semânticos (`--surface-*`, `--text-*`, `--border-*`) > troca por domínio (`[data-domain]`) > utilitários do Tailwind (`theme.css`). Código novo usa só os utilitários. Ainda há `var(--vee-*)` direto em vários componentes e `rgba` em sombras.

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
- O usuário pode trocar as duas cores: as variações saem de `--vee-media` e `--vee-games` por `color-mix`, e o texto sobre a cor (`-on`) é escolhido por contraste em `applyAccent`.
- A cor de um jogo entra só como borda, por `itemBorder` (`shared/utils`): 45% em repouso, cheia no hover. Na lista é uma faixa de 3px à esquerda.
- Cores de tipo: Series verde, Film ciano, Podcast magenta, Video series âmbar, Native azul, Emulated âmbar.

**Fontes mudam de nome no protótipo:** lá, `--font-display` é VT323 (aqui, `font-pixel`), `--font-pixel` é Silkscreen e `--font-mono` é JetBrains Mono. Silkscreen e JetBrains Mono não existem no app.

## Protótipo > código

Caminhos relativos a `src/modules/<módulo>/components` (ou `src/shared/components`).

| Protótipo (`ui_kits/vee-app`) | Código | Estado |
|---|---|---|
| `BootScreen` | `shell/organisms/BootScreen` | pronto |
| `WelcomeModal` | `account/organisms/WelcomeModal` | pronto, sem o passo de pastas de jogos e com o idioma a mais |
| `TitleBar` | `shell/molecules/Titlebar` | pronto |
| `Sidebar` | `shell/organisms/DashboardSide` | pronto |
| `LibraryScreen` | `library/pages/LibraryPage` | pronto |
| `SettingsModal` | `account/organisms/AccountModal` | pronto, com a aba Covers e o idioma a mais e sem as pastas padrão de jogos e ROMs |
| `DetailScreen` | `library/pages/ItemDetailPage` | pronto |
| `ContentModal` | `library/organisms/ItemEditor` | pronto, sem "Fill with AI" |
| `TagInput` | `shared/molecules/TagInput` | pronto |
| `CoverSearch` | `library/organisms/CoverSearch` | pronto, com fontes reais |

## Acessibilidade (WCAG 2.2 AA)

Regras para código novo:

- Tudo funciona por teclado, com foco visível. Botão só com ícone tem `aria-label`.
- Estado nunca só por cor: vem com texto ou ícone.
- Movimento reduzido vem de `base.css`; `motion-safe:` só se o estado final precisar ser outro.
- Dialog fecha com Esc, prende o foco e o devolve; para começar num campo, use `data-autofocus`, não `autoFocus`.
- Janela mínima de 1280 x 720; o texto precisa aguentar títulos longos.
- Os quatro tons de texto têm pelo menos 4.5:1 sobre todas as superfícies. São mais claros que os do protótipo: não copie os valores de lá.

A validação visual final é sempre do usuário.
