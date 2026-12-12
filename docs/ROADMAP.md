# Roadmap

Uma etapa fecha com: `npm run check` verde, validação do usuário no app, `/close-stage`, docs atualizadas e commit. Estados: vazio (não começou), `◐` (em andamento), `✅ (validar)` (pronto, esperando o usuário), `✅` (fechada).

Meta: **1.0.0** no GitHub Releases, com instalador para Windows. Cada etapa é uma branch e uma PR.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 0 | Bootstrap: docs, harness, testes e CI | `npm run check` e CI verdes | ✅ |
| 0.5 | Base segura | `npm audit` sem alerta alto ou crítico; CSP ativa; dev separado do banco real; nenhum fluxo apaga a conta salva; erros aparecem como erro | ✅ (validar) |
| 1 | Navegar na biblioteca: abas, busca, filtros, ordenação, lista e páginas | Tudo funciona nos dois domínios, com estado vazio | |
| 2 | Detalhes, criar, editar e excluir, com upload de capa | A mudança persiste ao reabrir; biblioteca vazia continua vazia | |
| 3 | Progresso e histórico | Avançar um episódio muda "Hours this month" com o valor certo | |
| 4 | Importar, exportar e backup | Exportar, limpar e importar devolve a mesma biblioteca; reimportar não duplica | |
| 5 | Abrir jogos | Um jogo Native e um Emulated abrem pelo app | |
| 6 | Busca de capas | Encontrar e salvar capa de filme, série, podcast e jogo | |
| 7 | Servidor MCP, leitura e escrita | Um cliente local lista, cria e atualiza; sem a chave é negado | |
| 8 | Acabamento | Ícone próprio, 1.000 itens sem travar, acessibilidade e textos revisados | |
| 9 | Release 1.0.0 | Instalador baixado do GitHub instala, abre e mantém os dados | |

## Definido para cada etapa

| Etapa | Ponto |
|---|---|
| 1 | Aba nova para `dropped`, contagens na sidebar, plurais ("1 games") e fim das barras falsas das estatísticas |
| 2 | Migration com `uid` por item (usado por 4 e 7). Capas reduzidas e só como `data:`. Exemplos viram opção nas boas-vindas. "Clear library" em Settings. Testes dos models contra SQLite real |
| 3 | Tabela `progress_log`. Só conta avanço feito nos controles, não correção no formulário; voltar desconta. Cards e "Resume" passam a abrir o item |
| 4 | Casa por `uid`; sem ele, por domínio, tipo, título e ano. Recusados são contados. Exportação sem chaves. Cópia automática do banco antes de importar, limpar ou migrar (3 últimas) |
| 5 | Sem shell; só `.exe` existente ou `steam://`. Emulador, ROM e argumentos por jogo. Launcher importado pede confirmação |
| 6 | TMDB e SteamGridDB com a chave do usuário, iTunes sem chave. Rede só ao clicar em buscar, só para esses domínios |
| 7 | Rust cuida da rede e da chave e repassa aos controllers TypeScript. Sem excluir e sem mexer em launcher, emulador ou argumentos. Chave nova, por cabeçalho |
| 8 | `tauri icon`, metadados do `Cargo.toml`, instância única, cores soltas para tokens, `motion-safe:` |
| 9 | Só NSIS. Tag `v*` gera release em rascunho; Actions por SHA. Antes da final, `v1.0.0-rc.1` |

## Achados abertos

| Etapa | Achado |
|---|---|
| 1 | "Hours this month" é fixo em 148 até a etapa 3 |
| 2 | `ItemsProvider` recria o seed sempre que a biblioteca está vazia |
| 2 | Cards e botões "Resume" e "Launch" parecem clicáveis e não fazem nada |
| 4 | `importLibrary` ignora o erro de `createItem` e informa sucesso para todos |
| 7 | A aba MCP já mostra endpoint e chave de um servidor que não existe |
| 8 | Settings mostra o caminho do banco instalado mesmo no `npm run dev` |

## Histórico

| Data | Etapa | Vereditos | Pendências |
|---|---|---|---|
| 2026-12-11 | 0 | quality: aprovado · security: aprovado · ui: corrigir > corrigido · docs: corrigir > corrigido | Nenhuma: CI verde e PR #1 mergeada; achados antigos do app foram para a 0.5 |
| 2026-12-12 | 0.5 | pr-review: aprovado, sem avisos | Validação no app. O dono pediu para seguir da 0.5 até a 9 direto na `main`, com `pr-review` em cada etapa, e validar tudo no fim |
