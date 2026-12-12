# Roadmap

Uma etapa fecha com: `npm run check` verde, validação do usuário no app, `/close-stage`, docs atualizadas e commit. Estados: vazio (não começou), `◐` (em andamento), `✅ (validar)` (pronto, esperando o usuário), `✅` (fechada).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 0 | Bootstrap: docs, harness, testes e CI | `npm run check` e CI verdes | ◐ |
| 0.5 | Correções da retomada | `npm audit` sem alerta alto ou crítico; CSP ativa; nenhum fluxo apaga a conta salva; erros aparecem como erro | |
| 1 | Abas filtradas | Cada aba mostra só os itens do seu estado ou tipo, com estado vazio | |
| 2 | Detalhes, criar, editar e excluir | A mudança persiste ao reabrir; biblioteca esvaziada não recebe o seed de novo | |
| 3 | Importação confiável | Itens inválidos são contados e informados; reimportar não duplica | |
| 4 | Abrir jogos | Um jogo Native e um Emulated abrem pelo card | |
| 5 | Servidor MCP | Um cliente local lista itens com a chave; sem a chave é negado | |

## Achados abertos

| Etapa | Achado |
|---|---|
| 0.5 | Se o banco falha ao ler a conta, `AccountGate` abre as boas-vindas; concluir sobrescreve a conta salva |
| 0.5 | "Replay welcome setup" abre vazio e, ao concluir, apaga avatar, cores e chave MCP. Não há como cancelar |
| 0.5 | Avisos de erro em Settings aparecem com ícone de sucesso, somem em 2,4 s e não são anunciados |
| 0.5 | Falha ao carregar itens não aparece: a tela mostra biblioteca vazia |
| 0.5 | `next dev` precisa de `-H localhost` e de uma versão corrigida (`docs/SECURITY.md`) |
| 0.5 | Foco do `Dialog`, `aria-current` na navegação e nomes do `AccentPicker` |
| 0.5 | Contraste de `text-dim` e `text-faint` abaixo do mínimo (`docs/DESIGN.md`) |
| 1 | Busca, ordenação e filtros do protótipo não têm etapa, e não há aba para `dropped`. Decidir antes de começar |
| 1 | Plural errado: "1 games", "1 titles", "1 items" |
| 1 | "Hours this month" é fixo em 148, e as barras das estatísticas são valores fixos |
| 2 | `ItemsProvider` recria o seed sempre que a biblioteca está vazia |
| 2 | Cards e botões "Resume" e "Launch" parecem clicáveis e não fazem nada |
| 2 | Models sem teste: SQL, `updateItem` sem `id` e colunas do TypeScript contra as da migration |
| 3 | `importLibrary` ignora o erro de `createItem` e informa sucesso para todos |
| 5 | A aba MCP já mostra endpoint e chave de um servidor que não existe |
| - | Actions do CI por tag, não por SHA: fixar antes de criar um workflow de release |

## Histórico

| Data | Etapa | Vereditos | Pendências |
|---|---|---|---|
| 2026-12-11 | 0 | quality: aprovado · security: aprovado · ui: corrigir > corrigido · docs: corrigir > corrigido | CI no GitHub só roda depois do push; achados antigos do app na 0.5 |
