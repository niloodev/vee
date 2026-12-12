# Roadmap

Uma etapa fecha com: `npm run check` verde, validação do usuário no app, `/close-stage`, docs atualizadas e commit. `✅ (validar)` = pronto, esperando o usuário. `◐` = em andamento.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 0 | Bootstrap: docs, harness, testes e CI | `npm run check` e CI verdes | ◐ |
| 0.5 | Correções da retomada | `npm audit --omit=dev` sem alerta alto ou crítico; CSP ativa; falha ao carregar a conta mostra erro, não as boas-vindas | |
| 1 | Abas filtradas | Cada aba mostra só os itens do seu estado ou tipo, com estado vazio | |
| 2 | Detalhes, criar, editar e excluir | A mudança persiste ao reabrir; biblioteca esvaziada não recebe o seed de novo | |
| 3 | Importação confiável | Itens inválidos são contados e informados; reimportar não duplica | |
| 4 | Abrir jogos | Um jogo Native e um Emulated abrem pelo card | |
| 5 | Servidor MCP | Um cliente local lista itens com a chave; sem a chave é negado | |

## Achados abertos

| Etapa | Achado |
|---|---|
| 0.5 | Se o banco falha ao ler a conta, `AccountGate` abre as boas-vindas; concluir sobrescreve a conta salva |
| 0.5 | Contraste de `text-dim` e `text-faint` abaixo do mínimo (`docs/DESIGN.md`) |
| 1 | "Hours this month" é fixo em 148, e as barras das estatísticas são valores fixos |
| 2 | `ItemsProvider` recria o seed sempre que a biblioteca está vazia |
| 2 | Cards e botões "Resume" e "Launch" parecem clicáveis e não fazem nada |
| 3 | `importLibrary` ignora o erro de `createItem` e informa sucesso para todos |

## Histórico

| Data | Etapa | Vereditos | Pendências |
|---|---|---|---|
