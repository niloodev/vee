# Arquitetura

Adaptação do guia agnóstico de stack do [bootstrap-architecture-atomic](https://github.com/niloodev/bootstrap-architecture-atomic/blob/main/handbook/03-architecture.md) (MVC + Atomic Design). Aqui fica só o que o Vee escolheu.

## Camadas e regra de dependência

```text
ENTRADA    src/app        rotas do App Router, finas: só compõem páginas e gates
FEATURES   src/modules    shell, library, media, games, account, backups, integrations, mcp, updates
DOMÍNIO    src/core       controllers > models > services, providers, tokens CSS
FOLHA      src/shared     componentes, tipos e idiomas (i18n), sem conhecer o domínio
NATIVO     src-tauri      janela, migrations do SQLite, backups, restauração e pasta de backup, abrir jogos e os atalhos deles, ícone perto do relógio, programas instalados, contas conectadas e acesso salvo, servidor MCP, atualização, instância única, permissões
```

- As dependências só descem. `shared` não importa nenhuma outra camada.
- Exceção única: `src/core/providers` compõe providers dos módulos (`GlobalProviders`).
- O ESLint (`no-restricted-imports`) garante as camadas e impede módulo de importar `core/services`. Ele não vê `import()` dinâmico, nem import entre módulos, nem módulo que chama função de model: isso é da revisão.

## Camada de dados

| Peça | Onde | Regra |
|---|---|---|
| Schema | `core/models/<x>/<x>.schemas.ts` | Zod é a fonte da verdade; os tipos vêm de `z.infer` |
| Model | `core/models/<x>/<x>.ts` | Único lugar com SQL no front (o do Rust: Backups, abaixo). Implementa `I<X>Models`. Sempre com parâmetros `$n` |
| Conversão | `core/models/<x>/<x>.utils.ts` | Linha do SQLite <> item do domínio |
| Controller | `core/controllers/<x>/<x>.ts` | Valida com o schema, chama o model, traduz exceção e devolve o envelope |
| Erros | `core/controllers/<x>/<x>.errors.ts` | Catálogo de `Message`, referenciado por nome |
| Nativo | `core/models/backup`, `launcher`, `installed`, `covers`, `stremio`, `steam`, `recomp`, `mcp`, `updates`, `shortcuts`, `tray` | Comando do Rust (`invoke`), plugin nativo e rede também só se usam em um model |
| Fontes de imagem | `core/models/covers` | `COVER_SOURCES` diz o que cada uma oferece; a busca fica em `sources/<fonte>.ts`. Fonte nova: os dois, o schema em `covers.schemas.ts`, o registro em `SEARCHES`, o endereço em `capabilities/default.json` e uma decisão |
| Conexão | `core/services/database` | Conexão única e preguiçosa com `sqlite:vee.db`. `replaceDatabase` fecha o banco para trocar o arquivo; depois, só recarregar a janela o reabre |
| Caso de uso | `modules/<x>/services` | Chama controllers e atualiza a store. Do model, só schema, tipos, constantes e o seed; nunca funções |

Envelope: `{ message, payload } | { error }` (`ControllerResult`). **O controller não lança exceção**: quem chama precisa testar `"error" in result`. Os controllers rodam no cliente (export estático) e falam com o SQLite pelo plugin do Tauri. Com `npm run dev:next` não há banco.

### Coluna nova em `items`

1. Migration nova: arquivo em `src-tauri/migrations/` e registro em `src-tauri/src/lib.rs`. Nunca edite uma já publicada.
2. Schema Zod, `ItemRow`, `ITEM_COLUMNS`, `toItem` e `toRowValues`.
3. O teste de ida e volta em `items.utils.test.ts` precisa cobrir o campo. `items.test.ts` roda as migrations e os models num SQLite real e falha se uma coluna ficar de fora.
4. Campo na tela: rótulo em `X.messages.ts`. Lista fechada: rótulos em `*_LABELS`. As colunas do outro domínio ficam `NULL`.

## Anatomia de uma unidade

Cada unidade é uma pasta, acessada pelo `index.ts`.

| Arquivo | Papel | Quando |
|---|---|---|
| `X.tsx` | View: só marcação, sem estado, efeito ou cálculo. Pode chamar `useText` direto | sempre |
| `X.hook.ts` | Estado, efeitos, dados derivados e handlers; exporta um `useX` | quando há comportamento |
| `X.types.ts` | Props e contratos | quando há tipos próprios |
| `X.constants.ts` | Valores fixos e mapas de variantes | opcional |
| `X.messages.ts` | Textos da unidade em todos os idiomas | quando há texto |
| `X.test.ts(x)` | Testes ao lado da unidade | quando há lógica |
| `subcomponents/` | Filhos usados só por X, nunca exportados | opcional |
| `index.ts` | Única porta de entrada | sempre |

Níveis: atoms (só props) > molecules > organisms > pages. Genérico vai para `src/shared/components/<nível>`; específico, para `src/modules/<x>/components/<nível>`. Só promova para `shared` com um segundo uso real.

## Módulos

Cada módulo de biblioteca exporta um `LibraryModule` (`id`, `label`, `icon`, `domain`, `nav`, `defaultTabId`, `Page`, `library`) em `<x>.config.tsx`, registrado em `shell/shell.config.tsx`. A sidebar e a página ativa saem desse registro.

| Módulo | Papel |
|---|---|
| `shell` | Janela, boot, navegação, providers de itens, tema e idioma, store do app |
| `library` | Telas da biblioteca e do item, iguais nos dois domínios. `browse/`: busca, filtros e páginas; `menu/`: entradas dos menus do item e da biblioteca; `rules/`: regras do item, do progresso e de abrir jogos; `services/`: gravações, uma por vez e em ordem |
| `media` / `games` | `<x>.library.ts`: abas, tipos e textos do domínio; `dashboard/`: funções puras de `IItem[]` para view model |
| `mcp` | Ferramentas do servidor MCP (`tools/`) e o provider que o liga e desliga |
| `account` | Perfil, boas-vindas, modal de configurações |
| `backups` | A cópia diária numa pasta (o provider confere ao abrir e de hora em hora), o `BackupsPanel` da aba Dados e o `RestoreDialog` |
| `integrations` | Serviços de fora, só leitura: `connectors/` (o que é de cada serviço), `engine/` (compara o que o serviço mostra com o último visto; funções puras), `services/` (conectar, prévia, importar e sincronizar), a aba de Configurações e o `SyncButton` da barra de título |
| `updates` | Atualização pelo GitHub: o provider consulta ao abrir e a cada 24 h; `useUpdates` e `useUpdateMenu` servem a aba Sobre e os menus; `UpdateDialog` mostra as novidades, baixa e instala |

Módulo novo: pasta, descriptor, registro no `shell/shell.config.tsx`, slice (se precisar) em `shell/store/appSlice/appSlice.ts` e `appSlice.types.ts`, e uma linha aqui.

### Gravar um item

Sempre por `changeItem` (ou `trackProgress`), passando uma função do item atual para o novo. Nunca grave uma cópia que estava na tela: outra mudança pode ter chegado no meio. `inOrder` põe cada gravação na fila; não chame um service que usa `inOrder` de dentro de outro `inOrder`, porque trava. Trabalho de muitas gravações (importar, limpar) vai em `asWhole`, e o que fecha o app, em `afterAllSaved`.

### Menu de contexto

- Item: `itemMenu` (`library/menu`) monta as entradas, e as ações vêm de `useItemActions`. Quem liga os dois é `useItemMenus` na biblioteca (com os avisos e o foco; vale para o botão direito e para as reticências) e `ItemDetailPage.hook` na tela do item: ação nova entra nos dois.
- Área nova: `MenuArea` com `label` e `items`; se o menu depende do alvo, `menuOf`. Um diálogo dentro da área já fica de fora. O menu é atalho: a ação precisa existir também num botão à vista.

### Integrações

- Cada serviço é um `Connector` (`integrations.types.ts`) em `CONNECTORS`; motor, telas e avisos não conhecem nenhum pelo nome. Serviço novo: `SERVICES` no model, o conector, o registro e o estado inicial em `integrationsSlice`.
- `integrations` guarda a conexão, e `integration_links`, um vínculo por título: `seen` é o último estado visto no serviço, e só uma diferença nele muda o item. `itemUid` nulo é um título que a pessoa deixou de fora; o de um item que não existe mais foi apagado no Vee. `written` guarda o que veio de uma fonte reserva, até a certa responder; `total`, o último total que o serviço disse, para separar do que a pessoa digitou.
- Um trabalho por vez em cada serviço (`services/queue.ts`). O `inOrder` fica nas gravações; o trabalho inteiro vai em `asWhole`. O motor é testado com um conector falso (`testing/fakeConnector.ts`) sobre um SQLite real, em `core/providers/integrations.test.ts`: é a camada que pode juntar módulo e banco. "Abrir em...": `services/outside.ts` entrega os links à `library` (`outsideLinks`), que não conhece o serviço.
- Stremio: `src-tauri/src/stremio.rs` fala com o serviço e entrega só o que o Vee usa; o conector (`connectors/stremio`) converte isso em item: `watched` lê os episódios vistos, `position` acha o lugar e `stremio.items` decide o que muda. Outro serviço reaproveita `remote.rs` (rede com limites), `vault.rs` (acesso salvo) e, na janela, `core/models/remote` e `core/controllers/remote` (motivo da falha).
- Steam: `steam.rs` lê os arquivos deste computador, e `steam_web.rs`, a conta, a loja e a janela do login. O conector junta os dois. `accounts` e `full` do `Connector` são para um serviço assim, que já funciona só com o computador; `watch` avisa quando os arquivos mudam.
- RecompLauncher: `recomp.rs` acha o programa pelo registro do link dele e lê a biblioteca e o catálogo; o catálogo, grande, só é relido quando muda ou quando aparece um jogo novo. O conector (`connectors/recomp`) não tem login: `accounts` diz que ele é deste computador.
- O que vale para todo jogo (horas, estado, preencher o vazio, vigiar os arquivos) fica em `connectors/games`. O `program` de um `RemoteTitle` é para o serviço que abre os jogos por um programa dele.
- Chave da pessoa: `KeyDialog` com um `KeyGuide` (passos, página e teste) serve à Steam e às capas. Página nova: `KeyPage` em `browser.rs`. Janela nova que abre página de fora: rótulo próprio, fora de `capabilities`. `only_from_vee` (`lib.rs`) recusa os comandos dela.

### Atalhos, repouso e servidor MCP

- `shortcuts.rs`: cria, muda e apaga os `.lnk`, o único registro. `taskbar.rs` acompanha o jogo aberto e junta as janelas dele ao botão do atalho. `library/services/shortcuts` desenha o ícone, e o `ShortcutsProvider` leva aos atalhos o que mudou no jogo.
- `--play` guarda o pedido e avisa a janela (`watchPlayRequests`); `useLaunchGame` abre o jogo ou chama `showWindow` para perguntar.
- `tray.rs`: a janela escondida segue viva, com os timers, mas não desenha. Nada pode supor que a janela está à vista.
- `src-tauri/src/mcp.rs` cuida da rede e da chave e não conhece as ferramentas: recebe as definições da janela ao ligar e devolve cada pedido a ela (evento `mcp-request`, resposta em `mcp_answer`). Ferramenta nova: só em `modules/mcp/tools`, com `z.strictObject` e teste. Precisa da janela viva.

### Backups

- `backup.rs`: backups automáticos deste computador. `backup_folder.rs`: a pasta escolhida e as cópias nela. `restore.rs`: conferir, preparar e trocar. `rebuild.rs`: o banco novo que recebe as linhas (o arquivo recebido nunca é usado).
- A janela nunca diz um caminho: pede por lugar (`computer`, `folder`, `file`) e nome. A pasta e o arquivo vêm do seletor do Windows.
- `restoreBackup` roda em `afterAllSaved` e, quando dá certo, não termina: nada grava dados antigos no banco novo antes de a janela recarregar. Copiar e trocar não se cruzam (`LibraryFile`).
- O SQL do Rust fica aqui: escreve só em cópias e bancos novos, e do banco do app só lê. Valor de fora só como parâmetro.
- Coluna nova entra sozinha na restauração (se guarda metades, `BY_HALVES`). Tabela nova: `TABLES` em `rebuild.rs`. Com chave, segredo, imagem ou confiança: veja `remove_keys` (`backup_folder.rs`) e as regras de `restore.rs`.

## Idiomas

Interface em inglês e pt-BR, sem biblioteca: tudo em `@/shared/i18n`.

| Peça | Regra |
|---|---|
| `Message` | Um texto em todos os idiomas. Crie com `message("English", "Português")`; texto com variável é uma função que devolve `Message` |
| `perLocale`, `untranslated` | Datas e números pelo `Intl`; texto igual em todos, como um título digitado |
| `useText()` | Devolve o `t(message)`. Traduza só ao mostrar: services, regras, store e controllers passam `Message` adiante |
| Funções puras de view model | Recebem `t` (`dashboard/`) |
| `LanguageProvider` | Escolhe o idioma: prévia em Settings > conta > Windows |

- O valor no banco não muda com o idioma: `status`, `type` e `unit` têm rótulo em `STATUS_LABELS`, `TYPE_LABELS` e `UNIT_LABELS`. No MCP, use `error.en`.
- Texto repetido entre unidades mora em um catálogo comum: `fieldMessages`, `itemMessages`, `searchMessages`, `browseMessages` e `domainMessages` (`library`), `commonMessages` (`shared/i18n`), `profileMessages` (`account`), `updateMessages` (`updates`), `integrationMessages` (`integrations`), `cardMessages` e `colorNames` (`shared/components`: nomes das cores prontas), `frogMessages` (`shared/i18n`: textos fixos das peças do frog-ui, passados nos `*Label`), `imageMessages` (`shared/utils`: erros de imagem).
- O ESLint recusa texto solto no JSX, mas não vê atributos (`label`, `aria-label`) nem ternários: isso é da revisão.
- O `title` de um `Dialog` ou `AlertDialog` é o nome traduzido, lido pelo leitor de tela (decisão #74). O `Dialog` recebe `closeLabel={t(frogMessages.closeDialog)}`; o `AlertDialog`, `cancelLabel` e `confirmLabel` traduzidos.
- Em pt-BR, prefira a versão curta: o texto costuma crescer uns 20%, e a janela mínima é de 1280 x 720.
- Idioma novo: `LOCALES`, `message` e `perLocale` (o TypeScript aponta os textos que faltam). Ele não vê `resolveLocale`, `LANGUAGE_OPTIONS` nem `nsis.languages` do `tauri.conf.json`.

## Estado

Uma store Zustand por montagem (`AppStoreProvider`), composta de slices de cada módulo em `shell/store/appSlice` e lida por `useApp()`, que lança erro fora do provider. Trabalho que continua depois do render, como uma sincronização, lê a store por `useAppStore()`; para mostrar algo, sempre `useApp()`. Cada slice separa `State` de `Actions`. Dados assíncronos têm `status`: `loading`, `ready` ou `error`; `updates` tem os próprios estados (`updatesSlice.types.ts`).

Ordem de abertura: `GlobalProviders` (store > idioma > conta > tema > relógio (`TrayProvider`) > itens > atalhos > MCP > atualização > integrações > backups) > `NativeMenuGuard` (tira o menu do navegador) > `BootGate` (abre direto; a tela de abertura só no primeiro uso ou em carga demorada, decisão #92) > `DomainScope` (cor do domínio ativo para tudo abaixo, diálogos inclusive) > `AccountGate` (erro se a conta não carrega, boas-vindas no primeiro uso) > `ShellPage` (erro se os itens não carregam).

## Definition of Done

- [ ] Pasta por unidade, import pelo barrel, view sem comportamento
- [ ] Regra de dependência respeitada
- [ ] Entrada validada com Zod; erros do envelope tratados e mostrados ao usuário
- [ ] Testes do comportamento novo, incluindo o caminho de erro
- [ ] Estados vazio, carregando e erro desenhados
- [ ] Docs, decisões e CHANGELOG no mesmo commit
- [ ] `npm run check` verde (e cargo, se mexeu em `src-tauri`)

## Alvo (dívida conhecida)

- **Ciclo entre módulos:** o `shell` importa os outros módulos para registrá-los, e todos importam `useApp` ou `AppStore` do `shell`. Alvo: store e acessor em um ponto neutro. Não aumente o ciclo: do `shell`, só `useApp`, `useAppStore` e os tipos `AppStore` e `AppStoreApi`.
- **Exceções entre módulos:** `library` é a base: `media`, `games`, `account`, `backups`, `integrations`, `mcp` e `updates` usam seus services, regras e componentes, e ela não conhece nenhum deles. `account` lê `mcp.constants`, os hooks e textos de `updates` e o painel, o `KeyDialog`, o `INTEGRATIONS_TAB`, os textos e o `emptyLibrary` de `integrations`, e o painel, o diálogo e o `DATA_TAB` de `backups`; o `shell`, o `useUpdateMenu`, o `SyncButton` e os slices de `updates`, `integrations` e `backups`.
- **Controllers fora dos services:** `AccountProvider.hook`, `ItemsProvider.hook`, `McpProvider.hook` e `mcp/tools` chamam controllers direto. Código novo usa um service do módulo.
