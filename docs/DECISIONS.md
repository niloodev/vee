# Decisões

Só se acrescenta: para mudar uma decisão, crie outra linha que substitui a antiga. Cite como "decisão #N".

| # | Data | Decisão | Motivo |
|---|---|---|---|
| 1 | 2026-06-15 | Tauri 2 com Next em export estático | App desktop leve com a stack web já conhecida |
| 2 | 2026-06-16 | SQLite local pelo plugin do Tauri, sem servidor | Local e offline por princípio |
| 3 | 2026-06-16 | Zod como fonte da verdade, com MVC e envelope uniforme | Um lugar só para validação e tipos |
| 4 | 2026-06-29 | Uma tabela `items` para os dois domínios | Busca e exportação simples; colunas do outro domínio ficam nulas |
| 5 | 2026-12-11 | Harness tamanho M do `bootstrap-architecture-atomic`, sem o Stop gate | Produto para usuários finais e um app só; o `/close-stage` já garante a revisão |
| 6 | 2026-12-11 | Uma branch por etapa e PR para a `main`, com merge do dono | CI e revisão antes de entrar na `main` |
| 7 | 2026-12-11 | Interface em inglês, sem i18n | Combina com o design de terminal; antes misturava dois idiomas |
| 8 | 2026-12-11 | Docs, agentes e respostas em pt-BR; código, commits e README em inglês | Mesmo padrão dos outros projetos |
| 9 | 2026-12-11 | Node 26 | LTS atual; o Vitest 5 não roda no 20 |
| 10 | 2026-12-11 | Prettier padrão, Vitest e camadas garantidas pelo ESLint | O padrão é verificado por ferramenta, não por memória |
| 11 | 2026-12-11 | Markdown fora do Prettier | O alinhamento de tabelas incha o contexto dos agentes |
| 12 | 2026-12-11 | Protótipo de design vira a skill `vee-design` | Versionado junto do código e carregado só quando necessário |
| 13 | 2026-12-11 | Quatro revisores: quality, security, ui e docs | `ui` une visual e acessibilidade para manter a triagem curta |
| 14 | 2026-12-11 | Guia genérico e apêndice do CMS saem de `docs/` | Eram ~136 KB em toda sessão; o guia vive no handbook |
| 15 | 2026-12-12 | A 1.0.0 inclui MCP local com leitura e escrita, sem excluir nem alterar launcher | Um cliente não pode plantar um programa para o usuário abrir |
| 16 | 2026-12-12 | O servidor MCP em Rust repassa os pedidos aos controllers TypeScript | Validação e SQL continuam em um lugar só |
| 17 | 2026-12-12 | Capas por upload e por busca na web. Substitui o "offline" da #2: a busca é a única chamada externa, e só ao clicar | Capas à mão para cada título seriam inviáveis |
| 18 | 2026-12-12 | Chaves das fontes de capa são do usuário, coladas em Settings | O repositório é público e não pode levar chave |
| 19 | 2026-12-12 | Atualização manual pelo GitHub Releases | Sem chave de assinatura para guardar nem consulta à rede ao abrir |
| 20 | 2026-12-12 | Histórico de progresso em tabela própria | "Hours this month" precisa saber quando o avanço aconteceu |
| 21 | 2026-12-12 | `npm run dev` usa outro `identifier` | Desenvolver não pode mexer na biblioteca real |
| 22 | 2026-12-12 | Módulo `library` com a tela de biblioteca; `media` e `games` só fornecem configuração | Os dois domínios têm a mesma tela. `media` e `games` podem importar `library`, que não os conhece |
| 23 | 2026-12-12 | Contagens das abas de tipo incluem todos os estados, até arquivados | É o comportamento do protótipo e o único jeito de achar um item por tipo em qualquer estado |
| 24 | 2026-12-12 | Cada item tem um `uid`, além do `id` do SQLite | O `id` muda de uma instalação para outra; importação e MCP precisam de uma identidade estável |
| 25 | 2026-12-12 | Imagens são reduzidas no app e guardadas no banco como `data:` WebP (capa até 480 x 720) | O banco continua sendo o único arquivo a copiar; a redução mantém cada capa em dezenas de KB |
| 26 | 2026-12-12 | Migrations novas em arquivos `.sql`, testadas contra o SQLite do Node | O SQL dos models e o das migrations passam a ser verificados juntos |
| 27 | 2026-12-12 | Exemplos só entram se a pessoa pedir no primeiro uso | Antes voltavam toda vez que a biblioteca ficava vazia |
| 28 | 2026-12-12 | O histórico guarda minutos, não episódios, e só os passos dados nos controles | Corrigir um número no formulário não é assistir; voltar um passo desconta os minutos |
| 29 | 2026-12-12 | Excluir um item mantém os minutos dele no histórico; Clear library apaga tudo | O tempo foi gasto de verdade, e limpar é recomeçar do zero |
| 30 | 2026-12-12 | A exportação leva itens e histórico, sem o perfil | O perfil carrega chaves, e refazê-lo leva segundos |
| 31 | 2026-12-12 | Backup com `VACUUM INTO` antes de importar ou limpar, e cópia dos arquivos antes de aplicar um schema novo; ficam os 3 últimos | `VACUUM INTO` dá uma cópia consistente com o banco aberto. Antes das migrations ainda não há conexão, e copiar basta |
| 32 | 2026-12-12 | Na importação, o item do arquivo substitui o da biblioteca com o mesmo `uid` | É o que se espera ao restaurar uma exportação; o backup cobre o engano |
| 33 | 2026-12-12 | Jogo abre por comando próprio em Rust, sem shell: só `.exe` em disco local ou `steam://` com número | Cobre os dois tipos de jogo com a menor superfície; rede, `.bat` e atalhos ficam de fora |
| 34 | 2026-12-12 | O primeiro lançamento de um launcher que não foi escolhido no formulário pede confirmação com o comando à vista (`launcherTrusted`) | Importar uma biblioteca não pode virar executar um programa |
| 35 | 2026-12-12 | `rust-version` 1.96, a mesma do CI | A 1.77 fazia o cargo travar versões antigas do Tauri |
| 36 | 2026-12-12 | Podcast e Video series ficam só com upload de capa | Os termos da busca do iTunes só permitem as artes para promover a loja da Apple, com selo; o Vee não se encaixa |
| 37 | 2026-12-12 | A rede passa pelo plugin HTTP do Tauri com lista fechada de endereços, e a CSP continua sem domínio externo | A lista vale no lado nativo, mesmo que algo rode dentro da janela |
| 38 | 2026-12-12 | O MCP recusa pedidos com `Origin`, além de conferir o `Host` e a chave | Cliente MCP não é página web; assim nenhum site aberto no navegador alcança a biblioteca |
| 39 | 2026-12-12 | A migration 8 desliga o MCP e apaga a chave antiga | O servidor nunca existiu, e a chave era previsível; ligar passa a ser uma escolha nova |
| 40 | 2026-12-12 | O schema Zod de cada ferramenta gera o JSON Schema enviado ao cliente | O que é anunciado e o que é validado não se separam |
| 41 | 2026-12-12 | Instalador só NSIS, por usuário, sem pedir administrador | Um arquivo para baixar, e o `.msi` não aceita versões como `rc.1` |
| 42 | 2026-12-12 | As etapas 0.5 a 9 vão direto para a `main`, a pedido do dono. Exceção à #6 | O dono valida tudo no fim; CI e `pr-review` rodaram em cada etapa |
| 43 | 2026-12-12 | Cada mudança de item lê, altera e grava num passo só da fila | Pedidos simultâneos do MCP e cliques na tela apagavam a mudança um do outro |
| 44 | 2026-12-12 | Arquivar um jogo mantém o launcher. Muda a regra do protótipo | Restaurar volta a funcionar sem refazer nada, e um cliente MCP não consegue apagá-lo |
| 45 | 2026-12-12 | Editar parte de um comando importado não o torna confiável | O resto do comando continuaria sem ninguém ter visto |
| 46 | 2026-12-12 | Se o backup antes das migrations falha, o banco não é aberto | Migrar sem cópia arrisca a biblioteca; a tela de erro explica e tenta de novo |
| 47 | 2026-12-12 | Interface em inglês e pt-BR; vazio segue o idioma do Windows. Substitui a #7. Código, MCP, README e CHANGELOG seguem em inglês | Pedido do dono depois do primeiro usuário |
| 48 | 2026-12-12 | Textos em um mecanismo próprio e tipado (`shared/i18n`), sem biblioteca | Dois idiomas e nenhum carregamento remoto: o TypeScript já acusa texto faltando |
| 49 | 2026-12-12 | Gênero é texto livre e não é traduzido: "Sci-Fi" e "Ficção científica" são dois filtros. A sugestão some se o item já tem o gênero em outro idioma | Quem cria os gêneros é a pessoa; traduzir só os conhecidos deixaria a lista misturada |
| 50 | 2026-12-12 | As etapas 10 a 13 se acumulam em branches empilhadas, com `pr-review` e validação no fim, e sobem juntas na 1.1.0. Exceção à #6, a pedido do dono | Um lançamento só para todo o feedback |
| 51 | 2026-12-12 | Toda imagem enviada passa pelo recorte, com a proporção de onde ela aparece. Sem biblioteca | A tela já cortava pelo centro sem perguntar; a conta é pequena e o `canvas` já era usado |
| 52 | 2026-12-12 | A cor do jogo é só enfeite: borda nos cartões e na capa, faixa na lista, nunca em texto | Qualquer cor serve sem prejudicar a leitura |
| 53 | 2026-12-12 | Atalho (`.lnk` ou `.url`) só serve para descobrir o programa: o que se grava continua sendo `.exe` local ou `steam://`. Complementa a #33 | O launcher segue com a menor superfície, e o atalho traz os argumentos certos |
| 54 | 2026-12-12 | Jogos instalados: Steam pelos arquivos locais dela, e atalhos do Menu Iniciar e da Área de Trabalho, um por vez e a pedido. Importação automática segue fora de escopo | Cobre as lojas sem integrar com cada uma, e nada entra na biblioteca sem a pessoa escolher |
| 55 | 2026-12-12 | Ao escolher um programa, o Vee preenche título, ícone, capa e argumentos, mas só o que está vazio ou o que ele mesmo preencheu | O ícone automático não pode tirar o que a pessoa escolheu |
| 56 | 2026-12-12 | Seletor de programa próprio em Rust, no lugar do plugin de diálogo | O plugin devolve o destino do atalho e perde os argumentos |
| 57 | 2026-12-12 | Steam (jogos) e TVmaze (séries) entram como fontes de capa sem chave. Complementa a #17, a #18 e a #37. Podcast e Video series seguem sem fonte de busca | O primeiro usuário não quis criar chaves, e as duas respondem sem cadastro |
| 58 | 2026-12-12 | Google só no navegador da pessoa: o Vee abre a busca e aceita a imagem colada, também para Podcast e Video series. Sem raspagem. Complementa a #36 | Raspar fere os termos, quebra sempre e abriria a rede para qualquer endereço |
| 59 | 2026-12-12 | Se parte das fontes falha, mostra o que veio com um aviso | Uma chave errada não pode esconder o que as outras acharam |
| 60 | 2026-12-12 | Programa escolhido por atalho com argumentos pede confirmação no primeiro lançamento, como o importado. Complementa a #34 | O atalho é um arquivo de fora: pode trazer um comando que a pessoa não viu |
| 61 | 2026-12-12 | Argumentos pertencem ao programa: ao trocar de programa, os antigos saem, salvo se for o mesmo arquivo em outra pasta. Ajusta a #55 | Argumentos de um jogo não servem para outro, mas mover a pasta não pode apagar o que a pessoa digitou |
| 62 | 2026-12-13 | A interface passa a usar o design system frog-ui, sem brigar com ele: peça do pacote no lugar da do Vee, mesmo mudando o layout, e conserto no pacote quando ela quase serve. Substitui a #12: `vee-design` vira referência histórica | O frog-ui nasceu do Vee e é a base de todos os projetos do autor; manter duas versões de cada peça faria as duas divergirem |
| 63 | 2026-12-13 | JetBrains Mono, VT323 e Silkscreen do pacote, servidas pelo app, no lugar da Geist do Google | É a tipografia do frog-ui, e fontes locais combinam com um app offline |
| 64 | 2026-12-13 | Enquanto o frog-ui não está no npm, ele vem de um `.tgz` em `vendor/`, fora do git, feito por `npm run sync:frog`. O job web do CI e o workflow de release falham no `npm ci` até a publicação: nenhuma tag sai antes disso | Sem binário no repositório; o autor aceitou o CI vermelho nesse intervalo |
| 65 | 2026-12-13 | Ícones: glifos do frog-ui quando houver equivalente, lucide no resto | O traço casa com os componentes sem travar a migração |
| 66 | 2026-12-13 | O `ui-reviewer` também é o crítico: roda o Impeccable na janela real, pela porta de depuração do WebView2, no fim de cada etapa que muda a tela, e todos os achados são corrigidos antes da validação do usuário. Ajusta a #13 | Revisar só o código não mostra o que se vê; o app real com dados de exemplo mostra |
| 67 | 2026-12-13 | As abas de tipo mostram e contam só o que não está arquivado; o arquivado fica em Archived, que tem filtro de tipo. Substitui a #23 | A soma dos tipos tem que bater com a Library: o crítico viu 79 na Library contra 70 + 35 nos tipos, e o dono pediu a mudança |
| 68 | 2026-12-13 | Da F1 à F5 da migração para o frog-ui, as etapas andam sem o dono: cada uma passa pelo crítico na janela, pelos quatro revisores e pelo `pr-review`, entra na `main` por PR com merge commit, e o que ele precisa ver na tela vai para `docs/VALIDATE.md`. Tag e release continuam dele | O dono precisou sair e pediu para voltar com tudo pronto na `main`, decidindo só a release |
| 69 | 2026-12-13 | O Vee não mexe mais no repositório do frog-ui, nem com `npm run sync:frog` (o build escreve lá): o que falta no pacote vira pendência em `docs/FROG-UI.md`, e o Vee contorna com peças do próprio pacote enquanto isso. Ajusta a #62 | O frog-ui passou a ser construído por outro agente; o dono roda as pendências lá depois |
| 70 | 2026-12-13 | As peças de imagem (`ImageCropper`, `CropButton`, `ImageUpload`, `AvatarUpload`) passam da F1 para a F2, e o `Chip` para a F4 | O recorte do pacote é um campo que devolve `File`, e as do Vee trabalham com data URL vinda de upload, colagem, busca e recorte de novo: a troca mora nos editores (F2). O `Chip` só existe no `FilterPanel` (F4) |
| 71 | 2026-12-13 | O que traduz um conceito do Vee fica como composição fina sobre peças do pacote: `StatusBadge` (estado do item em palavra e tom), `ColorField` (volta ao padrão e aviso de contraste), `GenreInput` (sugestões e limites do schema) e `RatingField` (volta a sem nota) | O pacote não conhece estado de item, cor de domínio nem gênero; refazer o visual seria brigar com ele, compor não é |
| 72 | 2026-12-13 | Nota volta a "sem nota" por um botão "Limpar nota" ao lado das estrelas (no filtro, "Qualquer nota"), e o progresso com total 0 aparece como em andamento | O `Rating` do pacote não volta a zero (pendência em `docs/FROG-UI.md`); total 0 quer dizer série em andamento, não 0% |
| 73 | 2026-12-13 | Barra de título, tela de abertura e prompt de terminal ficam como estão no Vee até o frog-ui entregar `Titlebar`, `BootScreen` e as outras peças da assinatura retrô (etapa 6 dele); a troca vira a etapa F6. A F3 não as improvisa com `Topbar` nem `BootLog` | O dono avisou que essas peças estão sendo criadas no pacote; improvisar agora seria refazer depois |
| 74 | 2026-12-13 | Diálogos com o `Dialog` e o `AlertDialog` do pacote, nomeados pelo título traduzido; saem os nomes de arquivo de terminal ("settings.sh"). O X se chama "Fechar diálogo"; um "Fechar" no rodapé só fica onde ele troca com "Cancelar" (Configurações) | O título do pacote é o nome lido e mostrado; a decoração era lida pelo leitor de tela e não dizia nada |
| 75 | 2026-12-13 | Uma composição só, `ImagePicker`, sobre o `ImageCropper` do pacote, no lugar de `ImageUpload`, `CropButton`, o recorte próprio e `AvatarUpload`: guarda a imagem em data URL dentro dos limites e aceita colar. No pôster da tela do item, abre num `Dialog`. Imagem colada (no campo ou na busca de capa) entra sem recorte, até 20 MB: o recorte do pacote ainda não ajusta uma imagem que já veio pronta (pendência em `docs/FROG-UI.md`) | O recorte do pacote já escolhe, recorta no lugar, troca e remove; o Vee só precisa do formato em que guarda a imagem |
| 76 | 2026-12-13 | Avisos de salvo e de falha nas Configurações com `toast()` e um `Toaster` único (`Notices`, no shell); seções das Configurações com `Tabs` | É o retorno recomendado pelo pacote, e as abas deixam a janela com uma altura só |
| 77 | 2026-12-13 | Lateral com o `Sidebar` do pacote (o `NavList` dele) e o perfil num `UserMenu`, com Configurações no menu; `Logo` do pacote com o `PlayMark` do Vee como marca; cores de tipo da lateral pelo `tone`, com Series e Native na cor do domínio. Sem recolher a lateral e sem `AppShell` por enquanto | É o que o pacote oferece para a moldura. Series e Native já seguiam o domínio; com uma cor própria parecida com outro tipo, os dois se confundem, mas o rótulo diz qual é. Recolher exigiria guardar a escolha e não foi pedido. O `AppShell` traz barra superior e `<main>` próprios, e a barra de título ainda é do Vee (F6) |
| 78 | 2026-12-13 | Tela de erro de carga com `EmptyState` num `Card` e `role="alert"`, em vez de `Banner`; boas-vindas num `Card` | O `Banner` é uma faixa no topo de uma página que funciona; aqui não há página por trás, e o erro precisa do botão de tentar de novo no centro |
| 79 | 2026-12-13 | Biblioteca com peças do pacote: cartão `PosterCard` em `Grid` (o título é o botão que abre o item), lista como `DataTable` sem ordenar pelas colunas (a ordem vem da barra), filtros com `MultiSelect` de gêneros, `Select` de tipo e `NumberInput` de ano, paginação do pacote com `SegmentedControl` para o tamanho da página; sai o `Chip` | Menos opções à vista nos filtros e uma peça do pacote para cada parte; a ordem da barra continua valendo nas duas visões |
| 80 | 2026-12-13 | Cores de tipo só pelo `tone` (`accent`, `info`, `highlight`, `warning`); saem as cores soltas dos tipos, do pôster e dos cartões. O destaque abre pelo botão "Abrir" visível, ao lado da ação principal; a cor de um jogo segue como borda no cartão e como faixa na lista | O `FeaturedCard` do pacote não abre pelo cartão inteiro, e o botão escondido lia "Abrir" duas vezes; a regra #52 continua |
