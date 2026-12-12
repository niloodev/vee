# Arquitetura

Adaptação do guia agnóstico de stack do [bootstrap-architecture-atomic](https://github.com/niloodev/bootstrap-architecture-atomic/blob/main/handbook/03-architecture.md) (MVC + Atomic Design). Aqui fica só o que o Vee escolheu.

## Camadas e regra de dependência

```text
ENTRADA    src/app        rotas do App Router, finas: só compõem páginas e gates
FEATURES   src/modules    shell, library, media, games, account, mcp
DOMÍNIO    src/core       controllers > models > services, providers, tokens CSS
FOLHA      src/shared     componentes e tipos genéricos, sem conhecer o domínio
NATIVO     src-tauri      janela, migrations do SQLite, backups, abrir jogos, servidor MCP, instância única, permissões
```

- As dependências só descem. `shared` não importa nenhuma outra camada.
- Exceção única: `src/core/providers` compõe providers dos módulos (`GlobalProviders`).
- O ESLint (`no-restricted-imports`) garante as camadas e impede módulo de importar `core/services`. Ele não vê `import()` dinâmico, nem import entre módulos, nem módulo que chama função de model: isso é da revisão.

## Camada de dados

| Peça | Onde | Regra |
|---|---|---|
| Schema | `core/models/<x>/<x>.schemas.ts` | Zod é a fonte da verdade; os tipos vêm de `z.infer` |
| Model | `core/models/<x>/<x>.ts` | Único lugar com SQL. Implementa `I<X>Models`. Sempre com parâmetros `$n` |
| Conversão | `core/models/<x>/<x>.utils.ts` | Linha do SQLite <> item do domínio |
| Controller | `core/controllers/<x>/<x>.ts` | Valida com o schema, chama o model, traduz exceção e devolve o envelope |
| Erros | `core/controllers/<x>/<x>.errors.ts` | Catálogo de mensagens, referenciado por nome |
| Nativo | `core/models/backup`, `launcher`, `covers`, `mcp` | Comando do Rust (`invoke`), plugin nativo e rede também só se usam em um model |
| Conexão | `core/services/database` | Conexão única e preguiçosa com `sqlite:vee.db` |
| Caso de uso | `modules/<x>/services` | Chama controllers e atualiza a store. Do model, só schema, tipos, constantes e o seed; nunca funções |

Envelope: `{ message, payload } | { error }` (`ControllerResult`). **O controller não lança exceção**: quem chama precisa testar `"error" in result`.

Os controllers rodam no cliente (export estático) e falam com o SQLite pelo plugin do Tauri. Com `npm run dev:next` não há banco.

### Coluna nova em `items`

1. Migration nova: arquivo em `src-tauri/migrations/` e registro em `src-tauri/src/lib.rs`. Nunca edite uma já publicada.
2. Schema Zod, `ItemRow`, `ITEM_COLUMNS`, `toItem` e `toRowValues`.
3. O teste de ida e volta em `items.utils.test.ts` precisa cobrir o campo. `items.test.ts` roda as migrations e os models num SQLite real e falha se uma coluna ficar de fora.

`items` é uma tabela só para os dois domínios: as colunas do outro domínio ficam `NULL`.

## Anatomia de uma unidade

Cada unidade é uma pasta, acessada pelo `index.ts`.

| Arquivo | Papel | Quando |
|---|---|---|
| `X.tsx` | View: só marcação, sem estado, efeito ou cálculo | sempre |
| `X.hook.ts` | Estado, efeitos, dados derivados e handlers; exporta um `useX` | quando há comportamento |
| `X.types.ts` | Props e contratos | quando há tipos próprios |
| `X.constants.ts` | Valores fixos e mapas de variantes | opcional |
| `X.test.ts(x)` | Testes ao lado da unidade | quando há lógica |
| `subcomponents/` | Filhos usados só por X, nunca exportados | opcional |
| `index.ts` | Única porta de entrada | sempre |

Níveis: atoms (só props) > molecules > organisms > pages. Genérico vai para `src/shared/components/<nível>`; específico, para `src/modules/<x>/components/<nível>`. Só promova para `shared` com um segundo uso real.

## Módulos

Cada módulo de biblioteca exporta um `LibraryModule` (`id`, `label`, `icon`, `domain`, `nav`, `defaultTabId`, `Page`, `library`) em `<x>.config.tsx`, registrado em `shell/shell.config.tsx`. A sidebar e a página ativa saem desse registro.

| Módulo | Papel |
|---|---|
| `shell` | Janela, boot, navegação, providers de itens e tema, store do app |
| `library` | Telas da biblioteca e do item, iguais nos dois domínios. `browse/`: busca, filtros e páginas; `rules/`: regras do item, do progresso e de abrir jogos; `services/`: gravações, uma por vez e em ordem |
| `media` / `games` | `<x>.library.ts`: abas, tipos e textos do domínio; `dashboard/`: funções puras de `IItem[]` para view model |
| `mcp` | Ferramentas do servidor MCP (`tools/`) e o provider que o liga e desliga |
| `account` | Perfil, boas-vindas, modal de configurações |

Módulo novo: pasta, descriptor, registro no `shell/shell.config.tsx`, slice (se precisar) em `shell/store/appSlice/appSlice.ts` e `appSlice.types.ts`, e uma linha aqui.

### Gravar um item

Sempre por `changeItem` (ou `trackProgress`), passando uma função do item atual para o novo. Nunca grave uma cópia que estava na tela: outra mudança pode ter chegado no meio. `inOrder` põe cada gravação na fila; não chame um service que usa `inOrder` de dentro de outro `inOrder`, porque trava.

### Servidor MCP

`src-tauri/src/mcp.rs` cuida da rede e da chave e não conhece as ferramentas: recebe as definições da janela ao ligar e devolve cada pedido a ela (evento `mcp-request`, resposta em `mcp_answer`). Ferramenta nova: só em `modules/mcp/tools`, com `z.strictObject` e teste. Precisa da janela aberta.

## Estado

Uma store Zustand por montagem (`AppStoreProvider`), composta de slices de cada módulo em `shell/store/appSlice` e lida por `useApp()`, que lança erro fora do provider. Cada slice separa `State` de `Actions`. Dados assíncronos têm `status`: `loading`, `ready` ou `error`.

Ordem de abertura: `GlobalProviders` (store > conta > tema > itens > MCP) > `BootGate` > `AccountGate` (erro se a conta não carrega, boas-vindas no primeiro uso) > `ShellPage` (erro se os itens não carregam).

## Definition of Done

- [ ] Pasta por unidade, import pelo barrel, view sem comportamento
- [ ] Regra de dependência respeitada
- [ ] Entrada validada com Zod; erros do envelope tratados e mostrados ao usuário
- [ ] Testes do comportamento novo, incluindo o caminho de erro
- [ ] Estados vazio, carregando e erro desenhados
- [ ] Docs, decisões e CHANGELOG no mesmo commit
- [ ] `npm run check` verde (e cargo, se mexeu em `src-tauri`)

## Alvo (dívida conhecida)

- **Ciclo entre módulos:** o `shell` importa os outros módulos para registrá-los, e todos importam `useApp` ou `AppStore` do `shell`. Alvo: store e acessor em um ponto neutro. Não aumente o ciclo: do `shell`, só `useApp` e `AppStore`.
- **Exceções entre módulos:** `library` é a base: `media`, `games`, `account` e `mcp` usam seus services, regras e componentes, e ela não conhece nenhum deles. `account` lê só `mcp.constants`.
- **Controllers fora dos services:** `AccountProvider.hook`, `ItemsProvider.hook`, `McpProvider.hook` e `mcp/tools` chamam controllers direto. Código novo usa um service do módulo.
