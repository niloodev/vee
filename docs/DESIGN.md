# Design

Fonte: skill `vee-design` (tokens, componentes e protótipo clicável em `ui_kits/vee-app`). Aqui fica o que já está no código. Se divergirem, o código vale e a diferença vira pergunta.

## Tokens (`src/core/assets/styles`)

Camadas: paleta (`--vee-*`) > apelidos semânticos (`--surface-*`, `--text-*`, `--border-*`) > troca por domínio (`[data-domain]`) > utilitários do Tailwind (`theme.css`). Componentes usam só os utilitários.

| Uso | Utilitários |
|---|---|
| Superfícies, da base ao poço | `bg-background`, `bg-surface-card`, `bg-surface-raised`, `bg-surface-well` |
| Texto | `text-text-strong`, `-body`, `-dim`, `-faint` |
| Bordas | `border-border-default`, `border-border-strong` |
| Destaque do domínio atual | `accent`, `accent-bright`, `-dim`, `-deep`, `-glow`, `-on` (texto sobre o destaque) |
| Estados | `status-watching`, `-completed`, `-backlog`, `-dropped`, `-archived`, `-installed` |
| Fontes | `font-mono` (tudo), `font-pixel` (VT323: títulos e números grandes) |
| Raios | `rounded-sm` 3px, `rounded-md` 5px, `rounded-lg` 8px |
| Movimento | `--vee-dur-fast` 110ms, `-med` 200ms, `-slow` 320ms, `--vee-ease-out` |

- Media é verde `#4ee98a`, Games é azul `#4d8bff`. Use `accent`, nunca `media` ou `games` direto, para a troca por `data-domain` funcionar.
- O usuário pode trocar as duas cores: as variações saem de `--vee-media` e `--vee-games` por `color-mix`.
- Cores de tipo: Series verde, Film ciano, Podcast magenta, Video series âmbar, Native azul, Emulated âmbar.

## Protótipo > código

| Protótipo (`ui_kits/vee-app`) | Código | Estado |
|---|---|---|
| `BootScreen` | `shell/organisms/BootScreen` | pronto |
| `WelcomeModal` | `account/organisms/WelcomeModal` | pronto, sem o passo de pastas de jogos |
| `TitleBar`, `Sidebar` | `shell/molecules/Titlebar`, `shell/organisms/DashboardSide` | pronto |
| `LibraryScreen` | `shared/organisms/DashboardView` | só a aba Library |
| `SettingsModal` | `account/organisms/AccountModal` | pronto, sem a aba Games |
| `DetailScreen`, `ContentModal`, `TagInput` | não existe | etapa 2 |
| `CoverSearch` | não existe | sem etapa |

## Acessibilidade (WCAG 2.2 AA)

- Tudo funciona por teclado, com foco visível. Botão só com ícone tem `aria-label`.
- Estado nunca só por cor: vem com texto ou ícone.
- Animação com `motion-safe:`. Dialog fecha com Esc.
- Janela mínima de 1280 x 720; o texto precisa aguentar títulos longos.

Dívida medida sobre `surface-card`: `text-dim` tem 3.1:1 e `text-faint` 1.8:1, abaixo dos 4.5:1 exigidos. Não use os dois em informação necessária até a paleta ser ajustada.

A validação visual final é sempre do usuário.
