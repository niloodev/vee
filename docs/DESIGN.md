# Design

Fonte: o design system **frog-ui** (`@niloodev/frog-ui`), que nasceu do visual do Vee. O que o pacote oferece está em `node_modules/@niloodev/frog-ui/HANDBOOK.md` e nos `.d.ts` de `dist`; cada peça viva está no site dele (https://frog-ui.niloo.dev/), com o showcase e o Storybook. A skill `vee-design` é só referência histórica (decisão #62).

## Regra de ouro: não brigar com o design system

- Se o Vee monta à mão algo que o frog-ui já tem, use a peça do pacote, mesmo que o layout mude. O que precisa continuar é o que a tela faz.
- Procure de cima para baixo: organismo, molécula, átomo. Só componha com peças menores quando nada servir.
- Proibido: CSS de remendo, sobrescrever token do pacote, classe interna `.frog-*` (só `frog-root` é pública) e import de dentro de `dist`. O ESLint barra os dois últimos.
- Peça que quase serve vira pendência em `docs/FROG-UI-NEXT.md` (o Vee não mexe no repositório do frog-ui, decisão #69); enquanto isso, contorne com peças do próprio pacote. Como o pacote chega ao Vee: `docs/DEPLOY.md`, Design system.

## Tokens (`src/core/assets`)

`global.css` importa, nesta ordem: Tailwind, `styles.css` e `tailwind.css` do pacote, e as camadas do Vee. A primeira linha (`@layer theme, base, frog, components, utilities;`) põe o pacote acima do reset do Tailwind e abaixo dos utilitários. As fontes vêm de `fonts.css` do pacote, importado no `layout.tsx`.

| Uso | Utilitários (do `tailwind.css` do frog-ui) |
|---|---|
| Superfícies | `bg-background`, `bg-surface-sunken`, `-card`, `-raised`, `-well` |
| Texto | `text-text-strong`, `-body`, `-dim`. `text-text-faint` **só decora** (separadores): texto legível usa `-dim` ou mais forte |
| Bordas | `border-border-default`, `border-border-strong` |
| Destaque do domínio | `accent`, `accent-text` (texto na cor do destaque), `-bright`, `-dim`, `-deep`, `-glow`, `-on` (texto sobre o destaque) |
| Fontes | `font-mono` (JetBrains Mono: tudo), `font-pixel` (VT323: títulos e números grandes), `font-label` (Silkscreen: rótulos curtos, nunca frase) |
| Raios, sombras, curvas | `rounded-sm`/`-md`/`-lg`, `shadow-sm`/`-md`/`-lg`, `ease-out`, `ease-in-out` |
| Durações | `duration-(--frog-dur-fast)`, `-med`, `-slow` |
| Significado | prop `tone` dos componentes: `accent`, `neutral`, `success`, `warning`, `danger`, `info`, `highlight` |

Camadas do Vee, em `styles/`:

| Arquivo | Papel |
|---|---|
| `tokens/domains.css` | `--vee-media` (verde) e `--vee-games` (azul) e a troca por domínio |
| `theme.css` | As animações próprias do Vee (abertura, piscar da marca) como utilitários `animate-*` |
| `base.css` | Anel de foco de todo controle (`--frog-focus-ring`, na cor do domínio) e movimento reduzido |
| `animations.css` | Os quadros das animações de `theme.css` |

## Domínios e cores

- O `DomainScope` (`shell/organisms`) envolve todo o shell, diálogos inclusive, com `data-domain` do domínio ativo e `data-accent="custom"`: `domains.css` aponta `--frog-accent` para a cor do domínio, e o pacote calcula o resto (texto legível, brilho, base). Só a abertura e as boas-vindas têm domínio próprio.
- O usuário pode trocar as duas cores. `applyAccent` grava `--vee-media` e `--vee-games` na raiz e só aceita `#rrggbb`; qualquer outra coisa volta ao padrão.
- A cor de um jogo entra pela prop `color` do `PosterCard`, do `FeaturedCard` e do `Cover` (borda e brilho, decisão #52) e, na lista, como o ponto antes do nome (`rowColor` do `DataTable`, decisão #83).
- Cores de tipo: Series verde, Film ciano, Podcast magenta, Video series âmbar. Na lateral, nos números, nos cartões e no tipo da tela do item, viram o `tone` (`accent`, `info`, `highlight`, `warning`). Series segue a cor do domínio (decisão #77). Jogo não tem tipo: fica na cor do domínio, e a plataforma é texto (decisão #108).

## Ícones

Glifo do frog-ui quando houver equivalente; lucide só para o que faltar. Falta que se repete vira pedido para o frog-ui.

## Vee > frog-ui

Caminhos relativos a `src/modules/<módulo>/components` ou `src/shared/components`. Etapas no `docs/ROADMAP.md`.

| Vee | frog-ui | Etapa | Estado |
|---|---|---|---|
| Tokens, fontes, troca por domínio | `styles.css`, `tailwind.css`, `fonts.css`, `data-accent` | 0 | feito |
| atoms `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `NumberInput`, `Switch`, `Alert`, `ProgressBar`, `Rating`; buscas; `account` `LanguageSelect`, `CopyField` e chaves de API | os de mesmo nome; `SearchField`; `Select`, `CopyField`, `CodeBlock`, `PasswordInput` | 1 | feito |
| atoms `Badge`, `Icon` | `StatusBadge` sobre o `Badge`; registro de ícones com glifos do pacote (decisões #65 e #71) | 1 | feito |
| atom `Chip` | `MultiSelect` (gêneros) e `Select` (tipo) nos filtros (decisão #79) | 4 | feito |
| molecules `SegmentedControl`, `TagInput`, `ColorPicker`; notas | `SegmentedControl`; `GenreInput`, `ColorField` e `RatingField` sobre `TagInput`, `ColorPicker` e `Rating` (decisões #71 e #83) | 1 | feito |
| molecules `ImageCropper`, `AvatarUpload`, `ImageUpload`, `CropButton` | `ImagePicker` sobre o `ImageCropper` (decisões #70 e #75) | 2 | feito |
| molecules `Dialog`, `ConfirmDialog`; avisos soltos; dicas | `Dialog`, `AlertDialog`, `Toaster` (via `Notices`), `Tooltip` (decisões #74 e #76) | 2 | feito |
| `AccountModal`, `ItemEditor`, `ImportDialog`, `LaunchDialog`, `CoverSearch`, `InstalledGames`; passos das boas-vindas | `Dialog` com `Tabs`; `Stepper` | 2 | feito |
| `shell/DashboardSide`, `ProfileCard`, `NavList`, `Logo` | `Sidebar`, `UserMenu`, `NavList`, `Logo` com a marca do Vee (decisão #77); sem `AppShell` (decisão #85) | 3 | feito |
| `shell/Titlebar`, `BootScreen`; `account` `TerminalPrompt`, `FeatureList` | `Topbar flush` com o caminho no centro e os botões da janela (`IconButton`) num grupo no fim; a abertura segue do Vee com `BootLog` e `ProgressBar` do pacote (decisões #84, #85 e #88); `List` e `Text` nas boas-vindas | 7 | feito |
| `GridBackground`, scanlines, `LoadError`, `EmptyState`; cartão das boas-vindas | `GridBackground`, `Scanlines`, `EmptyState` (o erro de carga num `Card`), `Card` | 3 | feito |
| `LibraryToolbar`, `FilterPanel`, `ItemGrid`, `ItemCard`, `ItemList`, `Pagination` | `SegmentedControl` (grade ou lista), `MultiSelect`, `Select`, `NumberInput`, `PosterCard` em `Grid`, `DataTable`, `Pagination` com `SegmentedControl` (decisão #79) | 4 | feito |
| `DashboardView`, `StatTile`, `StatsRow`, `FeaturedCard`, `FeaturedRow`, `SectionHead`, `ItemDetailPage` | `StatTile` em `Grid`, `FeaturedCard`, `SectionHead`, `DescriptionList`, `Card`, `Tag` do tipo (decisão #80) | 4 | feito |
| Contornos de `docs/FROG-UI.md`: notas, sugestões do `GenreInput`, `useReturnFocus`, `itemBorder`, botão "Abrir" do destaque, pôster da tela do item, `isCompact` e botões extras do `ImagePicker` | `RatingField` sobre o `Rating clearable`, `TagInput suggestions`, `Dialog`, prop `color`, `FeaturedCard onSelect`, `Cover`, `DataTable onRowOpen` e `rowColor`, `ImageCropper size="sm"` e `actions` (decisão #83) | 6 | feito |
| Contornos das pendências #26 a #34: botão "Limpar nota", botões próprios da janela, tempo das linhas da abertura, classe no `Logo`, botão da cor fora do campo | `Rating clearable` com `emptyLabel`, `Topbar flush` com `IconButton`, `BootLog onLine`, `Logo mark`, `ColorPicker suffix` e `hint` (decisão #88, frog-ui 0.4.0) | depois da 1.2 | feito |
| `MenuArea`, `MoreButton`; menus de item, biblioteca, lateral, barra de título, capa e campos de imagem | `ContextMenu` e `DropdownMenu` com `IconButton` (decisão #89; pendências #37 a #43) | 14 | feito |
| `integrations` `ServiceCard`, `SyncButton`, `ImportPreview` | `Card` com `StatusDot`, `Switch` e `ProgressBar`; `IconButton` com `Spinner` e `Tooltip`; `Dialog` com `DataTable` (pendências #44 e #45) | 18 | feito |
| `integrations` `KeyDialog`; `account` `KeyRow`, `WelcomeAccounts` | `Dialog` com `List`, `PasswordInput` e `Alert`; `StatusDot` com `Button`; o `IntegrationsPanel` no passo Contas (pendência #46) | 21 | feito |
| `backups` `BackupsPanel`, `RestoreDialog`; `account` `DataTab` | `Card` com `StatusDot`, `Alert` e `Button`; `Dialog` com `DataTable` (`onRowOpen`, `maxHeight`) e `Spinner`; `AlertDialog` com `description` e `DescriptionList` para confirmar | 26 | feito |

## Crítico visual

No fim de toda etapa que muda a tela, o `ui-reviewer` roda o roteiro `critique` do Impeccable na janela real, pela porta de depuração do WebView2. O Impeccable é uma skill global do autor (`%USERPROFILE%\.claude\skills\impeccable`): sem ela, o crítico revisa só o código e diz isso.

```bash
npm run dev:critic        # o app de dev com a porta 9222 (só 127.0.0.1)
npm run critic:library    # gera scripts/critic/library.json: 200 itens e progresso
node scripts/critic/capture.mjs --help   # fotos, cliques (--eval) e upload (--upload/--file)
```

- Uma vez por banco de dev: Settings > Dados > Importar, com `library.json`. Pela CDP: `capture.mjs --upload 'input[type=file][accept*=json]' --file scripts/critic/library.json` com a aba Dados aberta.
- `.impeccable/config.json` desliga as regras do detector que aqui são identidade: brilho de fósforo, paleta, cursor piscando, scanlines e grade.
- O botão do Next no canto (indicador de dev) não é do app: ignore.
- Cuidado ao clicar por `--eval`: o primeiro botão "Fechar" (ou "Close") é o de fechar a **janela**, na barra de título. Feche diálogos com Esc ou procure o botão dentro de `[aria-modal]`.

## Acessibilidade (WCAG 2.2 AA)

- Tudo funciona por teclado, com foco visível. Botão só com ícone tem nome acessível.
- Estado nunca só por cor: vem com texto ou ícone.
- Movimento reduzido vem do pacote e de `base.css`; `motion-safe:` só se o estado final precisar ser outro.
- Diálogo fecha com Esc, prende o foco e o devolve; para começar num campo, use `data-autofocus`.
- Texto fixo dos componentes do pacote é traduzido pelos `*Label`/`labels`, com `Message` (`docs/ARCH.md`, Idiomas).
- Botão direito, toque longo, tecla de menu e Shift+F10 abrem um menu onde há ação (`docs/ARCH.md`, Menu de contexto); em campo de texto, o do Windows.
- Janela mínima de 1280 x 720; o texto precisa aguentar títulos longos.

A validação visual final é sempre do usuário.
