# Roadmap

Uma etapa fecha com: `npm run check` verde, validação do usuário no app, `/close-stage`, docs atualizadas e commit. Estados: vazio (não começou), `◐` (em andamento), `✅ (validar)` (pronto, esperando o usuário), `✅` (fechada).

Meta: **1.0.0** no GitHub Releases, com instalador para Windows. Cada etapa é uma branch e uma PR (as 0.5 a 9 foram direto para a `main`, decisão #42).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 0 | Bootstrap: docs, harness, testes e CI | `npm run check` e CI verdes | ✅ |
| 0.5 | Base segura | `npm audit` sem alerta alto ou crítico; CSP ativa; dev separado do banco real; nenhum fluxo apaga a conta salva; erros aparecem como erro | ✅ |
| 1 | Navegar na biblioteca: abas, busca, filtros, ordenação, lista e páginas | Tudo funciona nos dois domínios, com estado vazio | ✅ |
| 2 | Detalhes, criar, editar e excluir, com upload de capa | A mudança persiste ao reabrir; biblioteca vazia continua vazia | ✅ |
| 3 | Progresso e histórico | Avançar um episódio muda "Hours this month" com o valor certo | ✅ |
| 4 | Importar, exportar e backup | Exportar, limpar e importar devolve a mesma biblioteca; reimportar não duplica | ✅ |
| 5 | Abrir jogos | Um jogo Native e um Emulated abrem pelo app | ✅ |
| 6 | Busca de capas | Encontrar e salvar capa de filme, série e jogo | ✅ |
| 7 | Servidor MCP, leitura e escrita | Um cliente local lista, cria e atualiza; sem a chave é negado | ✅ |
| 8 | Acabamento | Ícone próprio, 1.000 itens sem travar, acessibilidade e textos revisados | ✅ |
| 9 | Release 1.0.0 | Instalador baixado do GitHub instala, abre e mantém os dados | ✅ |

Meta seguinte: **1.1.0**, com o feedback do primeiro usuário. As etapas se acumulam e sobem juntas no fim (decisão #50).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 10 | Interface em inglês e pt-BR | Trocar o idioma muda tudo na hora e continua ao reabrir | ✅ |
| 11 | Recortar imagens e cor por jogo | Recortar capa, ícone e avatar; a cor aparece como borda sutil | ✅ |
| 12 | Atalhos, ícone do programa e jogos instalados | Escolher um jogo da Steam ou do Menu Iniciar preenche o launcher e o ícone, e ele abre; escolher o ícone à mão continua possível | ✅ |
| 13 | Capas e ícones sem chave, e release 1.1.0 | Achar capa sem chave e colar uma imagem do navegador; o instalador em pt-BR atualiza a 1.0.0 | ✅ |

## Definido para cada etapa

| Etapa | Ponto |
|---|---|
| 9 | Só NSIS. Tag `v*` gera release em rascunho; Actions por SHA. Antes da final, `v1.0.0-rc.1` |

## Achados abertos

| Etapa | Achado |
|---|---|
| depois da 1.0 | Título longo sobre capa clara nos destaques pode perder contraste à direita |
| depois da 1.0 | Views com `var(--vee-*)` direto e sombras em `rgba` |
| depois da 1.1 | A tela de abertura usa o idioma do Windows até a conta carregar e pode trocar no meio, se a conta usa outro |
| depois da 1.1 | O dono quer revisitar as telas novas (recorte, jogos instalados, busca de imagens) |

## Histórico

| Data | Etapa | Vereditos | Pendências |
|---|---|---|---|
| 2026-12-11 | 0 | quality: aprovado · security: aprovado · ui: corrigir > corrigido · docs: corrigir > corrigido | Nenhuma: CI verde e PR #1 mergeada; achados antigos do app foram para a 0.5 |
| 2026-12-12 | 0.5 | pr-review: aprovado, sem avisos | Validação no app. O dono pediu para seguir da 0.5 até a 9 direto na `main`, com `pr-review` em cada etapa, e validar tudo no fim |
| 2026-12-12 | 1 | pr-review: 1 sugestão, corrigida (definição de aba duplicada) | Validação no app |
| 2026-12-12 | 2 | pr-review: sem avisos; migration conferida em cópia do banco real | Validação no app |
| 2026-12-12 | 3 | pr-review: sem avisos; minutos conferidos no app compilado | Validação no app |
| 2026-12-12 | 4 | pr-review: 1 aviso, corrigido (a importação e a limpeza agora param se o backup falhar) | Validação no app |
| 2026-12-12 | 5 | pr-review: 1 sugestão, corrigida (Esc de um diálogo também fechava a tela do item) | Validação no app, com um jogo e um emulador de verdade |
| 2026-12-12 | 6 | pr-review: sem avisos; domínios e chave recusada conferidos contra os serviços reais | **Busca com resultado de verdade só testada com respostas simuladas: depende das chaves do usuário.** Podcast ficou sem busca (decisão #36) |
| 2026-12-12 | 7 | pr-review: sem avisos; conferido com o cliente oficial do MCP no app compilado | Validação no app, com o cliente de sua preferência |
| 2026-12-12 | 8 | quality, security, ui e docs: corrigir > corrigido (etapas 1 a 8 revisadas juntas) · pr-review: sem avisos | Validação no app. Ficaram abertos os achados abaixo |
| 2026-12-12 | 9 | pr-review: sem avisos; instalador testado com nome e banco próprios (instalar, usar, instalar por cima, desinstalar) e migração conferida em cópia do banco real | `v1.0.0-rc.1` em rascunho no GitHub. Falta o dono validar e, com o ok, sair a `1.0.0`. Testar com chaves reais de capa, um jogo e um emulador |
| 2026-12-12 | 0.5 a 9 | Validadas pelo dono, que autorizou publicar a `1.0.0` | Sem confirmação registrada de capa com chave real, de jogo e de emulador; o que aparecer vira `1.0.1` |
| 2026-12-12 | 10 | security: aprovado · quality, ui e docs: corrigir > corrigido | Validada pelo dono no app, com textos em pt-BR encurtados a pedido dele. Instalador em pt-BR ainda não testado: fica para a 13 |
| 2026-12-12 | 11 a 13 | security, quality, ui e docs: corrigir > corrigido · pr-review na branch inteira: 1 aviso e 1 sugestão, corrigidos | Validação do dono no app. Steam, TVmaze, recorte, cor e jogos instalados conferidos no app real |
| 2026-12-12 | 10 a 13 | Validadas pelo dono no app | Sobe na `main` com a tag `v1.1.0`; a release fica em rascunho até o dono publicar |
