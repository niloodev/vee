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

Meta seguinte: **1.2.0**, com a interface no design system frog-ui (decisão #62). Uma branch e um PR por etapa (`frog-N-nome`), com merge na `main` sem esperar o dono; o que ele precisa ver na tela vai para `docs/VALIDATE.md` (decisão #68). No fim de cada uma, o `ui-reviewer` roda o crítico do Impeccable na janela real e todos os achados são corrigidos antes da validação do dono. O layout pode mudar; o que cada tela faz, não. Mapa das peças em `docs/DESIGN.md`.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| F0 | Fundação: pacote local, tokens, fontes, troca por domínio, lint da regra de ouro e o crítico | O app abre igual em função, com as fontes e os tokens do pacote, nos dois domínios e com cor trocada | ✅ |
| F1 | Peças básicas e campos | Nenhum átomo ou campo do Vee que o pacote já tem; textos dos componentes em pt-BR | ✅ |
| F2 | Camadas e retorno | Diálogos, confirmações e avisos do pacote; Esc e foco como antes | ✅ |
| F3 | Moldura e navegação | Lateral, perfil, menu do usuário e telas de erro com peças do pacote; barra de título e abertura ficam para a F7 | ✅ |
| F4 | Biblioteca, item e painel | Grade, lista, filtros, painel e detalhe do pacote; 1.000 itens sem travar | ✅ |
| F5 | Limpeza | Sem `tokens/legacy.css`, sem peça de `shared` duplicada, docs finais | ✅ |
| F6 | Pacote do npm e pendências | O frog-ui vem do npm e o CI volta a instalar com `npm ci`; só sobram os contornos das pendências #26 e #27 (decisões #82 e #83) | ✅ |
| F7 | Assinatura retrô | Barra de título e prompt e lista das boas-vindas com peças do pacote (`Titlebar`, `List`...), a abertura com as peças dele por dentro (decisão #84), sem os brilhos com medida solta, e a moldura no `AppShell` se a barra dele puder ser a área de arrastar da janela (não pode: pendência #28, decisão #85) | ✅ |

Meta seguinte: **1.4.0**, com menus de contexto, atualização pelo GitHub e abertura direta. Uma branch e um PR por etapa, com a validação do dono em cada uma.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 14 | Menus de contexto | Botão direito, tecla de menu e reticências abrem o mesmo menu do item; o menu do navegador não aparece fora de texto | ✅ |
| 15 | Atualização pelo GitHub | O app avisa da versão nova, mostra as novidades e, com um clique, instala e reabre com os dados | ✅ |
| 16 | Abertura direta | Com conta criada, o app abre na biblioteca; a tela de abertura só no primeiro uso ou se a carga demorar | ✅ |
| 17 | Release 1.4.0 | Chave, ambiente `release` e regra de tags prontos (`docs/DEPLOY.md`); o instalador do rascunho entra por cima da 1.3.0 com os dados | ✅ |

Meta seguinte: integrações com Steam e Stremio (decisões #93 a #105). Uma branch só para as quatro, com revisores em cada etapa e a validação do dono no fim.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 18 | Base das integrações: vínculos, motor de sincronização, aba Integrações, botão de atualizar e avisos | Com um serviço simulado: importar duas vezes não duplica, um ajuste feito no Vee não é desfeito, um item apagado não volta, e acesso expirado e dados velhos avisam uma vez | ✅ |
| 19 | Stremio: conectar, addons, progresso, "Abrir no Stremio" e capas pelo Cinemeta | Conectar sem digitar nada no Vee; títulos com ficha no idioma dos addons da conta; ver um episódio lá muda o item aqui sem clique | ✅ |
| 20 | Steam: horas e última sessão locais, login e biblioteca completa | Fechar um jogo atualiza as horas; depois do login, os jogos não instalados entram num estado próprio; sem login, as horas continuam | ✅ |
| 21 | Conexão fácil para todos | Passo opcional nas boas-vindas; uma pessoa que nunca usou uma chave conecta os dois serviços sem ajuda; as chaves opcionais têm passo a passo com teste | ✅ |
| 22 | Release 1.5.0 | Release publicada e testada pelo dono; a atualização pelo próprio app fica em `docs/VALIDATE.md` | ✅ |

Meta seguinte: integração com o RecompLauncher (decisões #106 e #107).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 23 | RecompLauncher: jogos, horas, ficha, "Jogar" e "Abrir no RecompLauncher" | Conectar com um clique; jogar pelo Vee abre o jogo e as horas voltam sozinhas; o mesmo jogo na Steam não se mistura; com o programa ausente ou a biblioteca dele ilegível, nada muda | ✅ |

Pedido do dono durante a 23 (decisão #108).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 24 | Sem a divisão entre nativo e emulado | Nenhuma tela fala em tipo de jogo; um jogo emulado que já existia continua abrindo com o mesmo comando, e o de uma exportação antiga também, se o arquivo trouxer o emulador e os argumentos dele | ✅ |
| 25 | Release 1.6.0 | O Vee 1.5.0 instalado encontra a versão nova, atualiza pelo próprio app e abre com os dados | ✅ |

Meta seguinte: backup fora do computador, sem servidor (decisões #110 e #111). Uma branch só para as duas.

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 26 | Restaurar um backup pelo app, em Configurações e nas boas-vindas | Restaurar devolve a biblioteca daquele dia sem fechar o app; o que havia vira backup; um arquivo danificado, de fora ou de versão mais nova é recusado sem mudar nada | ✅ |
| 27 | Backup diário numa pasta escolhida | Com uma pasta do OneDrive, a cópia do dia aparece nela sem as chaves; dois computadores na mesma pasta não se misturam; a pasta que sumiu avisa uma vez por abertura | ✅ |
| | Backup direto no Google Drive (adiado) | Precisa de app verificado no Google, política de privacidade no site e domínio confirmado. Com a permissão `drive.file`, o Vee só veria os arquivos dele | |

Pedido do dono antes da próxima release (decisões #112 e #113).

| # | Entrega | Critério de aceite | Estado |
|---|---|---|---|
| 28 | Atalhos do Windows para os jogos, e o Vee aberto perto do relógio | O atalho abre o jogo com o ícone escolhido no Vee, com o Vee aberto ou fechado, sem mostrar a janela; trocar o nome ou o ícone muda o atalho; fechar a janela deixa o Vee parado perto do relógio, e isso se desliga em Configurações | ✅ |
| 29 | frog-ui 0.5.0 e notas de meia estrela (decisões #114 e #115) | Nenhum contorno das pendências #35 a #49 sobra no app; uma nota de 3,5 passa pelo editor, menu, filtro, exportação, restauração e MCP sem mudar | ✅ |
| 30 | Release 1.7.0 | O Vee 1.6.0 instalado encontra a versão nova, atualiza pelo próprio app e abre com os dados; os atalhos dos jogos continuam depois de instalar por cima | ◐ |

## Definido para cada etapa

| Etapa | Ponto |
|---|---|
| 9 | Só NSIS. Tag `v*` gera release em rascunho; Actions por SHA. Antes da final, `v1.0.0-rc.1` |
| 19 | O acesso salvo usa o recurso de credenciais do crate `windows`, que já está no projeto |
| 19 | Conexão, addons, posição e episódios vistos conferidos numa conta real em 2026-12-26. Falta medir quanto o Stremio demora para enviar o progresso durante a reprodução |
| 20 | Isolamento da janela de login conferido na janela real; estado e escolha da conta nas decisões #100 e #101. O dono conferiu o login de uma conta em 2026-12-27. Falta saber quanto dura a sessão |
| 21 | O dono conferiu as chaves em 2026-12-27. Chave recusada conferida contra os três serviços |

## Achados abertos

| Etapa | Achado |
|---|---|
| F6 | "Launcher" sem tradução em pt-BR e tamanhos de texto soltos (`text-[11..14px]`) em `DataTab`, `CoversTab`, `CoverSearch` e `TitleCell` (anterior à etapa); as caixas da aba `AboutTab` são feitas à mão onde o pacote tem `Card` |
| F7 | Sem atalho para pular a barra de título e a lateral: desde a 0.4.0 o `AppShell` aceita a área de arrastar (`topbarProps`), falta adotá-lo no lugar da barra própria (`shell/Titlebar`, sobre o `Topbar`) e do `Sidebar` solto (decisão #88); abertura sem os botões da janela (suspeita) |
| depois da 1.2 | A grade de miniaturas da busca de capas é feita à mão (`ul` com `grid-cols` e `img`): trocar por `Grid` e `Cover` do pacote; e os espaços entre os blocos do painel (`mb-[30px]`, `mb-[34px]`) por um `Stack` |
| F7 | Com um diálogo aberto a 1280 x 720, ele cobre a barra de título e não dá para arrastar nem fechar a janela (suspeita, anterior à etapa) |
| depois da 1.1 | Quando a carga demora, a tela de abertura usa o idioma do Windows até a conta carregar e pode trocar no meio, se a conta usa outro (raro desde a #92) |
| 16 | Uma carga que termina logo depois dos 500 ms mostra a tela de abertura por um instante, já saindo; e, na abertura direta, as fontes entram uns 20 ms depois da biblioteca |
| 14 | Os atalhos do navegador (F5, Ctrl+R, Ctrl+P) seguem ativos: recarregar perde o que está em edição sem salvar (anterior à etapa) |
| depois da 1.1 | O dono quer revisitar as telas novas (recorte, jogos instalados, busca de imagens) |
| 23 | Um arquivo da Steam que não pôde ser lido mostra o aviso de conferir a conexão (anterior à etapa): `Reading.error` já permite dizer o motivo certo |
| 23 | O `LaunchPanel` monta à mão uma superfície que o `Card` do pacote oferece (anterior à etapa) |
| 18 | `integrations/services/sync.ts` tem 600 linhas e junta a sincronização, a prévia e a importação: separar quando voltar a mexer nele |
| 28 | Sair pelo ícone perto do relógio, ou fechar a janela com o repouso desligado, encerra na hora: uma importação no meio para onde estava (no X, anterior à etapa) |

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
| 2026-12-13 | F0 | crítico Impeccable na janela: 6,9 de média, Nielsen 26/40, corrigir > corrigido (anel de foco, Configurações fora do domínio, seletor de domínio) e mais seis pedidos do dono (a até f, decisão #67) · security: aprovado · quality, ui e docs: corrigir > corrigido | Validada pelo dono no app duas vezes. Achados dos componentes que serão trocados foram para o aceite da F1 a F4. CI web e release vermelhos até o frog-ui sair no npm (decisão #64). Contraste do texto sobre cor própria: conserto no frog-ui |
| 2026-12-13 | F1 | crítico Impeccable na janela: 6,8 de média, Nielsen 27/40, corrigir > corrigido · quality: corrigir > corrigido (números inteiros, limite de gêneros, RatingField) · security: aprovado · ui: corrigir > corrigido (barra animada sem total, PasswordInput) · docs: corrigir > corrigido | Sem validação do dono no app (decisão #68): itens em `docs/VALIDATE.md`. Nove pendências do pacote em `docs/FROG-UI.md` |
| 2026-12-13 | F2 | crítico Impeccable na janela: 6,4 de média, Nielsen 27/40, corrigir > corrigido (Cancelar traduzido, colar texto na busca, avisos no topo, foco devolvido, Configurações de altura fixa, imagem compacta) · quality: corrigir > corrigido (imagem que muda por fora, limite de arquivo, corrida na leitura) · security: aprovado, com tetos de bytes e pixels e o avatar no `imageSchema` · ui: corrigir > corrigido · docs: corrigir > corrigido | Sem validação do dono no app (decisão #68): itens em `docs/VALIDATE.md`. Pendências #11 a #14 em `docs/FROG-UI.md`; imagem colada entra sem recorte até o pacote ajustar uma imagem pronta |
| 2026-12-13 | F3 | crítico Impeccable na janela: 7,7 de média, Nielsen 28/40, corrigir > corrigido (foco depois de limpar a busca, níveis de título, peso da lateral, abertura num `Card`) · quality: corrigir > corrigido (cursor do logo, iniciais pelo pacote, testes do menu) · security: aprovado · ui: aprovado, com CSS morto apagado · docs: corrigir > corrigido | Sem validação do dono no app (decisão #68): itens em `docs/VALIDATE.md`. Pendências #15 e #16 em `docs/FROG-UI.md`. `AppShell` e o atalho para pular a navegação ficam para a F6 |
| 2026-12-13 | F4 | crítico Impeccable na janela: 7,2 de média, Nielsen 27/40, corrigir > corrigido (título longo na lista, paginação, Abrir duplicado, fatos, filtros numa linha) · quality: corrigir > corrigido (células em subcomponentes, testes de tipo, ano e página) · security: aprovado · ui: corrigir > corrigido (destaque sem capa até o véu do pacote) · docs: corrigir > corrigido | Sem validação do dono no app (decisão #68): itens em `docs/VALIDATE.md`. Pendências #17 a #24 em `docs/FROG-UI.md`; a #6 saiu porque o Vee trocou de peça (decisão #79). A busca desalinhada a 1600px foi para a F5, junto da limpeza do `Container` |
| 2026-12-13 | F5 | crítico Impeccable na janela: 8,5 de média, Nielsen 30/40, aprovado (cor fixa do Fechar e largura da tela do item corrigidas) e o alinhamento da barra pedido pelo dono · quality, security, ui e docs: aprovado, com ajustes no teste do `CARD_COLOR` | Sem `tokens/legacy.css`. Nenhuma peça de `shared` refaz o pacote: `ItemCard`, `FeaturedCard`, `Pagination`, `LoadError`, `ItemGrid`, `ItemList` e `FeaturedRow` são camadas sobre peças dele. Sobra só a F6, que espera o frog-ui. Pendência #25 em `docs/FROG-UI.md` |
| 2026-12-14 | F6 | crítico Impeccable na janela: 7,8 de média, Nielsen 29/40, corrigir > corrigido (nota limpável sem teclado, título cortado sem reticências, busca da capa com ícone, filme sem duração em texto) · quality: aprovado, com testes da linha da lista, do destaque e da barra em andamento · security: aprovado, `npm audit --omit=dev` limpo · ui: corrigir > corrigido (aviso de contraste na cor do jogo, tipo depois do título; a busca da capa segue só com ícone porque o recorte alto já desenha a barra assim) · docs: corrigir > corrigido | frog-ui do npm (0.3.0). Pendências #26 e #27 em `docs/FROG-UI.md`. Itens em `docs/VALIDATE.md` |
| 2026-12-14 | F7 | crítico Impeccable na janela: 7,3 de média, Nielsen 28/40, corrigir > corrigido (texto da barra que não arrastava, linhas da abertura que pulavam, legenda ilegível, marca pequena no logo) · quality: aprovado, com testes do fim da abertura e campo morto removido · security: aprovado · ui: corrigir > corrigido (leitor de tela ouve só a fase da abertura, landmark da barra de volta) · docs: corrigir > corrigido | Pendências #28 a #30 em `docs/FROG-UI.md`. Os pontos da barra ficam como decoração de terminal; o dono confere em `docs/VALIDATE.md` |
| 2026-12-14 | 1.2.0 | Versão 1.2.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, `CHANGELOG` fechado e tag `v1.2.0`: o `release.yml` gera a release em rascunho | Publicar o rascunho é do dono (`docs/DEPLOY.md`) |
| 2026-12-14 | depois da 1.2 | editor e capa horizontal: crítico Impeccable na janela 7,3 > corrigido > 8,2, Nielsen 33/40, aprovado · frog-ui 0.4.0: crítico 8,2, Nielsen 33/40, corrigir > corrigido (zero da nota escrito, "Sem nota" nativo, nome do botão da cor, legenda da abertura); barra com o caminho no centro (`Topbar`) a pedido do dono, validada sem crítico · quality: corrigir > corrigido (`focusFirstInput` morto, testes da abertura com movimento e da busca horizontal) · security: aprovado, com teste da capa horizontal externa · ui: corrigir > corrigido (teclas que zeram a nota no leitor de tela, barra sem utilitário que briga com o pacote) · docs: corrigir > corrigido | Pendências #35 e #36 em `docs/FROG-UI-NEXT.md`; #26 a #34 resolvidas na 0.4.0. Achado aberto: grade da busca de capas e espaços do painel. Itens em `docs/VALIDATE.md` |
| 2026-12-14 | 1.3.0 | Versão 1.3.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, `CHANGELOG` fechado e tag `v1.3.0`: o `release.yml` gera a release em rascunho | Publicar o rascunho é do dono (`docs/DEPLOY.md`); o rascunho da 1.2.0 continua lá |
| 2026-12-23 | 14 | crítico do Impeccable na janela: média 7,9, achados do Vee corrigidos · quality, ui e docs: corrigir > corrigido (o rodapé do cartão não abria o item; concluir pelo menu sem Desfazer) · security: aprovado · pr-review: 2 sugestões, corrigidas | Pendências #37 a #43 do frog-ui: menu longo rola por dentro no meio de 720 px, e o Esc pode rolar a página. O menu do Windows em texto (`docs/VALIDATE.md`) só o dono vê |
| 2026-12-24 | 15 | crítico do Impeccable na janela: média 8,2, Nielsen 29/40, corrigir > corrigido (aviso, progresso e erro fixos no rodapé) · quality: corrigir > corrigido (o Vee sumia da tela se o Windows recusasse o instalador, download trocado por uma consulta em curso, importação cortada no meio) · security: corrigir > corrigido (o manifesto aceitava uma chave que o app recusa, preparação do ambiente `release`) · ui e docs: corrigir > corrigido (foco na aba Sobre e na tela do item, texto de privacidade das Capas) | Atualização conferida com dois instaladores de teste e um servidor local; com o GitHub de verdade, só na etapa 17, junto da chave do dono |
| 2026-12-24 | 16 | quality: corrigir > corrigido (a espera pelos itens não tinha teste) · security: aprovado · ui, só pelo código: corrigir > corrigido (clarão na carga perto de 500 ms, cor da conta antes da pintura, cliques durante a saída, anúncio da carga demorada) · docs: corrigir > corrigido | Tempos medidos no app compilado: biblioteca em cerca de 0,7 s com 1.000 itens, primeiro uso com a animação inteira e banco travado de propósito |
| 2026-12-24 | 1.4.0 | Versão 1.4.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, chave pública da atualização, ambiente `release` e regra de tags prontos, `CHANGELOG` fechado e tag `v1.4.0`: o `release.yml` gera a release em rascunho | Direto na final, sem `rc`, a pedido do dono: a primeira atualização pelo GitHub de verdade será a da 1.4.0 para a seguinte. Publicada e validada pelo dono em 2026-12-24, instalada por cima da 1.3.0 |
| 2026-12-26 | 18 | quality, security, ui e docs: corrigir > corrigido (esvaziar ou desconectar no meio de uma importação, falha de gravação que parecia sucesso, vínculos sem dono, foco e avisos do cartão, caminho de volta para o que ficou de fora) | Validação do dono no fim da 21. O motor é testado sobre um SQLite real, com um serviço simulado |
| 2026-12-26 | 19 | crítico do Impeccable na janela: média 7,6, Nielsen 29/40, corrigir > corrigido (Tab preso na prévia, foco perdido, resultado de "Atualizar agora", botão "Parar" na importação) · quality: corrigir > corrigido (série concluída que ganha episódios, especial que zerava a série, conexão nova apagada pela desconexão, prévia velha que duplicava, texto da fonte reserva que ficava) · security: corrigir > corrigido (cancelar com a confirmação a caminho ainda conectava, imagem pequena que abre enorme) · docs: corrigir > corrigido | Conferido no app de dev com uma conta real: conectar, prévia, importar, sincronizar e abrir no Stremio. Validação do dono no fim da 21. Pendências #44 e #45 do frog-ui |
| 2026-12-26 | 20 | crítico do Impeccable na janela: média 8,3, Nielsen 31/40, corrigir > corrigido (foco perdido ao importar, estado contraditório durante o login, lista espremida, textos que não serviam à Steam) · quality: corrigir > corrigido (disco desconectado virava "Não instalado", jogo de mesmo nome trocado por outro, título que virava número, imagens perdidas em bibliotecas grandes) · security: corrigir > corrigido (cancelar deixava a sessão no disco, janela do login que segurava o app aberto, confiança dada a argumentos importados, limites dos arquivos locais) · docs: corrigir > corrigido | Conferido no app de dev com a Steam deste computador: conectar, importar, horas, isolamento e cancelamento da janela, e imagens e textos trocados à mão que ficam depois da sincronização. **O login numa conta não foi testado: só o dono pode.** Validação do dono no fim da 21 |
| 2026-12-26 | 21 | crítico do Impeccable na janela: média 7,8, Nielsen 28/40, corrigir > corrigido (chave colada com texto em volta falhava calada, erro fora do campo, conta certa não dita, passo Contas sem título e com rolagem, "Desfazer" ao remover uma chave) · quality: corrigir > corrigido (avisos que não apareciam nas boas-vindas, chave perdida que só se trocava pelo login, exemplos repetidos depois de importar, duas chaves misturadas ao colar) · security: corrigir > corrigido (texto que não tem cara de chave saía do Vee, chave antiga que podia vencer o login novo) · docs: corrigir > corrigido | Chaves falsas recusadas pelos três serviços na janela real. No app compilado, com o banco de dev: sincronizar, prévia, imagens da Steam e teste de chave de capa sem nenhum bloqueio da CSP. **Chaves de verdade e os passos de cada página, só o dono pode conferir.** Pendência #46 do frog-ui |
| 2026-12-27 | 18 a 21 | pr-review na branch inteira: 1 aviso e 5 sugestões, corrigidos ("Reconectar" na barra de título abria o login para quem usa uma chave), e 1 sugestão nos achados abertos | Validadas pelo dono no app em 2026-12-26 |
| 2026-12-27 | 1.5.0 | Versão 1.5.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, `CHANGELOG` fechado e tag `v1.5.0`: o `release.yml` gera a release em rascunho | Publicada e testada pelo dono em 2026-12-27. Instalada por cima da 1.4.0: a primeira atualização pelo próprio app fica para a versão seguinte (`docs/VALIDATE.md`) |
| 2026-12-27 | 23 | crítico do Impeccable na janela: média 7,9, Nielsen 32/40, corrigir > corrigido (botão sem efeito ao conectar, ícone de "Emulados", cartões longos, motivo cortado em "Jogar") · quality: corrigir > corrigido ("Jogar" quebrava se o programa mudasse de pasta, uma ficha estranha derrubava o catálogo) · security: aprovado, com o jogo ligado sempre no programa que o Windows registra e datas do futuro ignoradas · ui, pelo código: corrigir > corrigido (aviso que mandava conferir a internet, anel de foco cortado nas boas-vindas, foco depois da prévia) · docs: corrigir > corrigido | Validada pelo dono no app, antes das correções dos revisores: o que mudou está em `docs/VALIDATE.md`. O CI da PR #15 passou, com o `next build` |
| 2026-12-27 | 24 | crítico do Impeccable na janela: média 8,0, Nielsen 31/40, corrigir > corrigido (plataforma fora da lista e da busca, "Jogar" sem a ROM) · quality: corrigir > corrigido (exportação antiga importada por cima apagava o launcher de quem usava o emulador padrão) · security: aprovado, com limite de tamanho na conversão e os argumentos de rede registrados em `docs/SECURITY.md` · ui, pelo código, e docs: corrigir > corrigido | Validada pelo dono no app, antes das correções dos revisores: o que mudou está em `docs/VALIDATE.md`. O CI da PR #15 passou, com o `next build` |
| 2026-12-27 | 1.6.0 | Versão 1.6.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, `CHANGELOG` fechado e tag `v1.6.0`: o `release.yml` gera a release em rascunho | Publicada pelo dono em 2026-12-27. Primeira atualização de verdade pelo próprio app, da 1.5.0 para a 1.6.0, no Vee dele: a migration 15 rodou no banco, com cópia antes |
| 2026-12-29 | 26 e 27 | security: corrigir > corrigido (um backup com o esquema adulterado mantinha a confiança de um launcher: agora só as linhas passam, para um banco novo; o Stremio não pedia para reconectar) · quality: corrigir > corrigido (falha seguinte calada depois de uma cópia manual, restaurar apagava backups, cópia e troca ao mesmo tempo, gravação antiga que podia cair no banco novo) · ui: corrigir > corrigido (Backups no topo da aba Dados, foco e aviso da lista vazia, erro velho ao lado de "Ligado", origem na confirmação) · docs: corrigir > corrigido · pr-review na branch inteira: 3 avisos e 1 sugestão, todos de teste, corrigidos | Validadas pelo dono no app antes das correções dos revisores: o que mudou está em `docs/VALIDATE.md`. Conferido na janela real: cópia, restauração e volta de um banco quebrado pela tela de erro. O `next build` não coube na memória deste computador: fica para o CI |
| 2026-12-29 | 28 | crítico do Impeccable na janela: média 8,1, Nielsen 32/40, corrigir > corrigido (dez achados, seis médios) · security: corrigir > corrigido (um título com "@" fazia o Windows procurar um arquivo na rede ao ler o atalho; o Vee aceitava a si mesmo como launcher e se abria sem fim) · quality: corrigir > corrigido (o jogo se perdia quando quem o abriu fechava logo; um jogo sem atalho herdava o ícone de outro; instalar uma versão nova apagava os atalhos; aviso quando o Windows não deixa apagar) · ui, pelo código: corrigir > corrigido ("Ver o jogo" jogava fora uma edição aberta) · docs: corrigir > corrigido · pr-review na branch inteira: 3 avisos e 3 sugestões, corrigidos | Validada pelo dono no app antes das correções dos revisores: o que mudou está em `docs/VALIDATE.md`. Conferido na janela real: fixar, abrir com o Vee aberto, escondido e fechado, e o ícone com um jogo do RecompLauncher. A regra da desinstalação foi provada com um instalador de teste mínimo. O CI da `main` passou, com o `next build`. O dono validou o resto em 2026-12-29, menos os atalhos ao instalar a próxima versão e ao desinstalar (`docs/VALIDATE.md`) |
| 2026-12-29 | 29 | crítico do Impeccable na janela: média 8,3, Nielsen 34/40, corrigir > corrigido (reticências que sumiam sobre imagem clara, nota de jogo sem número, recorte com os botões cobertos) · security: corrigir > corrigido (uma nota infinita num backup adulterado derrubava a tela; a CSP impedia ajustar uma imagem salva no app instalado) · quality: corrigir > corrigido (testes do filtro e do Desfazer com meia estrela) · ui, pelo código: corrigir > corrigido (textos do recorte em inglês, ícone próprio para a ordenação) · docs: corrigir > corrigido · pr-review na branch inteira: 1 aviso e 1 sugestão, de teste, corrigidos | Validada pelo dono no app antes das correções dos revisores: o que mudou está em `docs/VALIDATE.md`. "Ajustar" conferido no app compilado, com a CSP ligada. O CI da `main` passou, com o `next build` |
| 2026-12-29 | 1.7.0 | Versão 1.7.0 em `package.json`, `tauri.conf.json` e `Cargo.toml`, `CHANGELOG` fechado e tag `v1.7.0`: o `release.yml` gera a release em rascunho | Publicada pelo dono em 2026-12-29, e o site passou a oferecê-la. Falta atualizar um Vee 1.6.0 instalado e conferir o que está aberto em `docs/VALIDATE.md` |
