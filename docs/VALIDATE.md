# Validar

O que o dono precisa conferir no app quando as etapas andam sem ele (decisão #68). Mais novo primeiro. Item substituído fica riscado, com a rodada que o trocou. Em 2026-12-28 e em 2026-12-29, o dono validou tudo o que estava aberto até ali, em bloco, menos o que só dá para conferir com a próxima versão. Abra o app com `npm run dev` (banco de dev) ou `npm run dev:critic` (com a porta do crítico).

## 2026-12-29 · frog-ui 0.5.0, depois dos revisores

- [ ] No app instalado: Editar um título com capa salva > "Ajustar" abre o recorte, sem erro
- [ ] Botão direito no fundo da biblioteca: "Ordenar por" tem ícone próprio, diferente do de "Filtros"

## 2026-12-29 · frog-ui 0.5.0 e meia estrela

O dono validou a etapa no app em 2026-12-29, sem comentar item a item.

- [x] Editor e tela do item: a metade esquerda da estrela dá meia nota, e passar o ponteiro na nota marcada mostra "Limpar nota"
- [x] Filtros: nota mínima 3,5 deixa de fora o que tem 3
- [x] Botão direito num título > "Sua nota": escolher uma nota mostra o aviso, e a nota aparece no cartão
- [x] Botão direito no fundo da biblioteca > "Ordenar por" abre ao lado
- [x] Com a janela em 1280 x 720, o menu de um cartão de baixo cabe inteiro, sem rolar por dentro
- [x] Reticências no cartão (ao lado do título) e no destaque, com fundo próprio, à vista sobre qualquer imagem
- [x] Cartões de jogo e lista: a nota agora traz o número ao lado das estrelas
- [x] Botão direito na capa, no editor: "Ajustar imagem" abre o recorte, e a tela rola até os botões dele
- [x] Barra de título: dica em cada botão, o fechar fica vermelho, e o ícone de restaurar são dois quadrados
- [x] Configurações > Integrações > "Escolher o que entra": a lista rola inteira, sem páginas

## 2026-12-29 · Atalhos dos jogos, depois dos revisores

O dono validou a etapa no app em 2026-12-29. Aqui fica o que mudou depois e o que ainda não foi provado. No app de dev, os atalhos do menu Iniciar vão para `Vee games (dev)` e só abrem com o servidor do front no ar (`npm run dev:next`). A janela preta de console não existe no app instalado.

- [x] Um jogo da Steam pelo atalho: aberto, fica no botão fixado, com o ícone escolhido no Vee
- [x] Um launcher que estava fechado: quando o jogo abre, a janela do launcher volta a ter o ícone dela
- [x] Com algo digitado no editor, usar o atalho de um jogo arquivado: o aviso não oferece "Ver o jogo", e o texto continua lá
- [x] Excluir um jogo com atalho apaga o atalho; limpar a biblioteca, não
- [ ] Só dá para conferir com a próxima versão: instalar por cima, com "desinstalar antes" marcado: os atalhos ficam. Desinstalar: somem

## 2026-12-29 · Backups, depois dos revisores

O que mudou na tela depois da validação da seção seguinte.

- [x] Configurações > Dados: "Backups" é a primeira seção, acima de "Arquivo da biblioteca"
- [x] A frase sobre quais cópias ficam na pasta, e a do "Local dos dados"
- [x] A confirmação de restaurar diz de onde veio o backup
- [x] Na tela de erro da conta (difícil de provocar), o botão "Restaurar um backup"

## 2026-12-29 · Backups

O dono validou a etapa no app em 2026-12-29, sem comentar item a item. No app de dev, as cópias vão para `Vee backups (dev)`.

- [x] Configurações > Dados > "Escolher uma pasta", numa pasta do OneDrive: a primeira cópia sai na hora, e o arquivo aparece em `Vee backups (dev)`
- [x] A cópia chega ao site do OneDrive
- [x] "Fazer backup agora", "Trocar a pasta" e "Desligar": as cópias já feitas ficam
- [x] Renomear a pasta no Explorador e fazer backup: o painel e a lista de restaurar dizem que ela sumiu
- [x] Restaurar: a lista mostra os backups deste computador e os da pasta; abrir um diz quantos títulos e jogos ele tem
- [x] Mudar um título, restaurar um backup de antes: a janela recarrega sozinha com a biblioteca daquele dia, e o que havia aparece na lista. Com o Stremio conectado, a sincronização seguinte traz de volta os títulos da conta
- [x] Escolher um arquivo que não é do Vee: é recusado, e nada muda
- [x] Restaurar da pasta: um jogo cujo launcher mudou desde então pergunta antes de abrir; as chaves e as contas conectadas continuam
- [x] Primeiro uso (apague a pasta do app de dev antes): "Já uso o Vee: restaurar um backup" traz tudo de volta

## 2026-12-27 · Jogos sem tipo

- [x] A lateral dos jogos só tem Biblioteca, Instalados, Não instalados e Arquivados; os filtros não têm "Tipo"
- [x] Cartões, lista e tela do jogo mostram a plataforma e o ano, e o destaque, a plataforma, sem "Nativo" nem "Emulado"
- [x] Buscar por uma plataforma, como "PC", acha os jogos dela
- [x] Novo jogo e Editar: sem tipo, emulador nem ROM; a dica dos argumentos explica o caso do emulador
- [x] Configurações sem a aba Jogos
- [x] Um jogo emulado: launcher no emulador, a ROM entre aspas nos argumentos, e "Jogar" abre a ROM; ao lado dele aparece o comando, com a ROM
- [x] Escolher o emulador no launcher preenche o ícone vazio com o do emulador: diga se incomoda
- [x] A lista com uma plataforma de nome longo: o texto cortado aparece ao parar o ponteiro
- [x] Importar uma exportação antiga com jogos emulados: os novos entram como jogos comuns e pedem confirmação antes de abrir

## 2026-12-27 · Integrações: RecompLauncher

Nada é escrito no RecompLauncher. O dono validou a etapa em 2026-12-27, sem comentar item a item. Os quatro últimos itens são das correções que vieram depois.

- [x] Configurações > Integrações > "Conectar o RecompLauncher": conecta na hora, sem login
- [x] A prévia: Paper Mario e Pokopia marcados, Super Paper Mario (sem tempo jogado) desmarcado
- [x] Capa, capa horizontal, ícone, ficha e horas na tela do jogo
- [x] "Jogar" abre o jogo sem perguntar nada, com o RecompLauncher aberto e com ele fechado
- [x] Fechar o jogo: em um minuto ou dois, as horas mudam no Vee sem clique
- [x] "Abrir no RecompLauncher", no menu do botão direito e na tela do item, abre a página do jogo
- [x] Remover um jogo no RecompLauncher: vai para "Não instalados" com as horas; instalar de novo o traz de volta
- [x] Desconectar: os jogos ficam e continuam abrindo
- [x] Um jogo não instalado explica o que fazer, com a frase inteira
- [x] Só com o teclado: fechar a prévia devolve o foco ao cartão do serviço
- [x] Boas-vindas > Contas, só com o teclado: o anel de foco do cartão aparece inteiro
- [x] A dica do botão de atualizar, na barra de título: "Atualizar os serviços conectados"

## 2026-12-26 · Conexão fácil

O dono aprovou as etapas 18 a 21 em 2026-12-26, sem comentar item a item: vale para esta seção e para as duas seguintes. Em 2026-12-27, disse que testou o login real na Steam e as chaves, e depois publicou e testou a 1.5.0.

Os passos das chaves foram escritos sem ver as páginas por dentro: confira se batem com o que você vê ao entrar em cada site.

- [x] Configurações > Dados > "Repetir as boas-vindas": terceiro passo, Contas; conectar ali mesmo e entrar
- [x] No primeiro uso, "Agora não, entrar" leva à biblioteca sem conectar nada
- [x] Entrar no meio de uma conexão: as Configurações abrem na aba Integrações, onde ela continua
- [x] "Pôr uma chave" do TMDB e do SteamGridDB: a página certa abre, os passos batem, e colar a chave já testa e guarda
- [x] Colar a chave curta do TMDB: o aviso diz qual é a certa
- [x] Colar a linha inteira da página (com o texto em volta): o Vee acha a chave no meio
- [x] Trocar e remover uma chave ("Desfazer" traz de volta); as outras mudanças abertas nas Configurações continuam lá
- [x] Steam > "Usar uma chave": traz os jogos não instalados sem o login
- [x] Peça a alguém que nunca usou uma chave para conectar os dois serviços sem ajuda

## 2026-12-26 · Integrações: Steam

Nada é escrito na Steam. O login numa conta real só o dono pode conferir, e ele conferiu em 2026-12-27: os testes param na página de login.

- [x] Configurações > Integrações > "Conectar a Steam": com várias contas neste computador, dá para escolher; conecta na hora, sem login
- [x] A prévia lista os jogos instalados; os que já estavam no Vee aparecem como "Já está lá" e não duplicam
- [x] Horas e última vez na tela do jogo iguais às da Steam
- [x] Trocar capa, capa horizontal e ícone de um jogo da Steam (e de um título do Stremio), atualizar algumas vezes: os seus ficam
- [x] Jogar algo pela Steam e fechar: em um minuto ou dois, as horas mudam no Vee sem clique
- [x] "Entrar na Steam": a janela é a página da Steam (senha, QR ou o aviso no celular); depois do login ela fecha sozinha e a prévia mostra também os não instalados
- [x] Um jogo não instalado: aba "Não instalados", sem "Jogar"; instalar pela Steam o leva para "Instalados"
- [x] Desconectar o disco dos jogos com o Vee aberto: eles continuam "Instalados"
- [x] Fechar a janela do login no meio: volta ao que era, sem erro
- [x] No dia seguinte ao login, atualizar funciona sem pedir login de novo
- [x] Desconectar, conectar de novo e clicar em "Entrar na Steam": pede o login outra vez

## 2026-12-26 · Integrações: Stremio

Use a sua conta: nada é escrito no Stremio. O app de dev tem banco e acesso próprios, separados do Vee instalado.

- [x] Configurações > Integrações > "Conectar o Stremio": o navegador abre, você confirma e volta; o Vee mostra a sua conta sem digitar nada
- [x] A prévia lista seus títulos; importar mostra o andamento, e dá para fechar as Configurações no meio
- [x] Fichas no idioma dos addons da conta, com capa, episódios e o ponto certo (confira uma série pela metade, uma terminada e um filme)
- [x] Assistir a um episódio no Stremio e voltar ao Vee: o item anda sozinho, sem clique, e as horas do mês somam
- [x] Mudar o progresso, a nota ou o título no Vee e atualizar: o que você mudou fica
- [x] Apagar no Vee um título que veio de lá: não volta sozinho; em "Escolher o que entra" dá para trazer de novo
- [x] Botão de atualizar na barra de título, e a dica com a hora da última vez
- [x] "Abrir no Stremio" no menu do botão direito e na tela do item
- [x] Desconectar: os títulos ficam; conectar de novo na mesma conta pergunta outra vez o que entra
- [x] Buscar capa de um filme sem ter chave nenhuma; as chaves do TMDB e do SteamGridDB agora ficam nesta aba

## 2026-12-24 · Abertura direta

O dono aprovou a etapa no app compilado em 2026-12-24, sem comentar item a item. Confira no app compilado: o `npm run dev` carrega devagar e mostra a tela de abertura à toa. A carga demorada e o primeiro uso foram medidos num app de teste; o erro ao abrir o banco só tem teste automático.

- [x] Abrir o Vee com a conta criada: vai direto à biblioteca, sem a animação e sem piscar
- [x] Primeiro uso (banco vazio: feche o app e tire o `vee.db` da pasta do banco de dev, `docs/DEPLOY.md`): a animação inteira e depois as boas-vindas

## 2026-12-23 · Atualização pelo GitHub

O dono aprovou a etapa no app em 2026-12-24, com uma atualização simulada, e depois instalou e validou a 1.4.0 publicada, sem comentar item a item.

O app de dev não se atualiza: nele só dá para ver a aba Sobre sem a consulta. Os outros pontos valem no instalador de teste (`docs/DEPLOY.md`) ou da 1.4.0 para a versão seguinte. A 1.5.0 foi instalada por cima da 1.4.0 em 2026-12-27: a primeira atualização de verdade pelo próprio app foi a da 1.5.0 para a 1.6.0, feita pelo dono no mesmo dia, sem comentar item a item.

- [x] Configurações > Sobre: versão, "Procurar agora" e a chave "Procurar ao abrir o Vee"; as seis abas cabem na janela nos dois idiomas
- [x] Aviso de versão nova ao abrir; "Ver novidades" abre o diálogo com as duas versões e as novidades
- [x] "Atualizar e reabrir": baixa com progresso, instala sem perguntas e reabre na versão nova com a biblioteca igual
- [x] Sem internet: silêncio ao abrir, erro claro ao clicar em "Procurar agora"
- [x] Menu do perfil e botão direito na lateral: "Procurar atualizações" ou "Atualizar para <versão>"

## 2026-12-23 · Menus de contexto

O dono aprovou a etapa no app em 2026-12-23, sem comentar item a item.

- [x] Botão direito num campo de texto e num texto selecionado (a sinopse, por exemplo): o menu do Windows, com copiar e colar. Diga se ele traz coisa demais, como Imprimir ou buscar na web: dá para trocar por um menu próprio só com Copiar
- [x] Botão direito num cartão, numa linha da lista, num destaque e no botão de reticências: o mesmo menu; Shift+F10 também, com o cartão focado
- [x] Pelo menu: concluir episódio, mudar o estado, jogar, arquivar com Desfazer e excluir com a pergunta; o aviso diz o que mudou
- [x] Botão direito no fundo da biblioteca, na lateral, na barra de título, na capa da tela do item e num campo de imagem do editor
- [x] Esc com o menu aberto na tela do item fecha só o menu
- [x] As reticências nos cartões: tamanho e lugar

## 2026-12-14 · Editor e capa horizontal

- [x] Editor (novo e editar, nos dois domínios): capa numa coluna; na outra, a capa horizontal e, embaixo, ícone e cor (jogos) ou ano e nota (mídia); sem espaço vazio entre as imagens
- [x] Cor: o botão de padrão (seta de voltar) ou limpar dentro do campo, antes do botão das cores, com o nome ao parar o ponteiro; a dica embaixo do campo (editor e Configurações > tema)
- [x] Nota: sem o botão "Limpar nota"; clicar na estrela marcada, Delete ou Backspace zeram (editor, tela do item e filtro, onde zero é "Qualquer nota"); o valor ou "Sem nota" escrito ao lado das estrelas
- [x] Barra de título: "vee · <aba>.sh" à esquerda, o caminho no centro, os botões da janela colados na borda direita e na altura da barra, o fechar vermelho ao passar o ponteiro; arrastar e maximizar continuam
- [x] Abertura: as linhas entram uma a uma sem a caixa mudar de altura, e a barra de progresso acompanha (desde "Abertura direta", só no primeiro uso ou em carga demorada)
- [x] Cartões de jogo com cor: ~~o tipo ("NATIVO") volta à cor do tipo~~ (jogo não tem mais tipo, decisão #108), a cor do jogo só na borda e na luz; o editor não avisa mais de cor escura
- [x] Destaques com a capa horizontal quando houver, e com a vertical quando não houver; buscar a capa horizontal na Steam
- [x] Espaço entre "Todos os jogos" (e "Voltar a jogar") e os cartões

## 2026-12-14 · F7, assinatura retrô

- [x] ~~Barra de título: três pontos, "vee · <aba>.sh", o caminho com o ponto aceso e os botões da janela~~ trocada em "Editor e capa horizontal" (decisões #86 e #88); arrastar pela barra (inclusive pelo texto), duplo clique para maximizar, minimizar, maximizar e fechar
- [x] Abertura: logo maior, linhas com "ok" aceso, barra com a porcentagem, sem o orbe de brilho; entra sozinha quando os dados ficam prontos (desde "Abertura direta", só no primeiro uso ou em carga demorada)
- [x] Boas-vindas: lista com ícones e a linha "> ..." do perfil

## 2026-12-14 · F6, pacote do npm e pendências

- [x] Nota: escolher de novo a estrela atual volta a "sem nota", no editor, na tela do item e no filtro; ~~o botão "Limpar nota" continua para o teclado~~ saiu em "Editor e capa horizontal" (decisão #88)
- [x] Destaques do painel com a capa de fundo e o texto legível sobre ela; o cartão inteiro abre o item, e só jogos que abrem pelo app têm o botão Jogar
- [x] Grade, destaques e pôster da tela do item com a cor do jogo na borda e no brilho; na lista, um ponto na cor do jogo antes do nome
- [x] Lista: clicar em qualquer lugar da linha abre o item; título longo cortado com reticências, inteiro ao parar o ponteiro
- [x] Pôster da tela do item sem capa: iniciais com brilho
- [x] Barra "em andamento" parada numa série sem total: diga se parece progresso (o crítico achou que sim); filme sem duração segue em texto
- [x] ~~Tipo do cartão ("NATIVO") na cor do jogo quando ele tem cor~~ resolvido na 0.4.0 do frog-ui (decisão #88)
- [x] Gêneros sugeridos embaixo do campo; amostras de cor com nome (leitor de tela)
- [x] Ícone do jogo e avatar no recorte compacto, com Buscar (e Do programa) na barra do recorte; recortar de novo uma imagem já salva ou colada
- [x] Diálogos devolvem o foco a quem abriu e começam no primeiro campo
- [x] Barra da biblioteca alinhada pelo meio, com a mesma altura em todos os controles

## 2026-12-13 · F5, limpeza

- [x] Barra, filtros e conteúdo alinhados a 1280 e a 1600; ~~os controles da barra da biblioteca com a mesma altura e o mesmo topo~~ (trocado na F6: alinhados pelo meio); tela do item mais estreita (64rem), com a barra dela alinhada
- [x] Nada mudou de cor depois da saída dos tokens antigos (abertura, barra de título, logo, bordas dos jogos)

## 2026-12-13 · F4, biblioteca, item e painel

- [x] Grade: cartões do pacote com estado, ícone do tipo, progresso, nota e borda na cor do jogo; abrir pelo título e voltar com o foco no cartão
- [x] Lista: tabela com título, estado, progresso e nota, na mesma ordem da barra
- [x] Filtros: gêneros num campo de escolha múltipla, tipo numa lista, nota mínima e anos com setas
- [x] Paginação: números de página e o tamanho da página
- [x] Painel: números com ícone na cor do tipo, destaques com a ação; ~~"Abrir" à parte só quando a ação é jogar~~ (trocado na F6: o cartão inteiro abre)
- [x] Tela do item: tipo numa etiqueta (diferente do selo de estado), fatos do jogo, detalhes num cartão
- [x] Fatos do jogo: "Não definida" apagado; filtro de um gênero que nenhum título tem mais continua visível e removível
- [x] 1.000 itens sem travar (critério da etapa)
- [x] ~~Regressões aceitas até o frog-ui resolver (`docs/FROG-UI.md` #21 e #24)~~ resolvidas na F6. Antes: destaques sem a capa de fundo, e os botões de grade ou lista sem a dica visível

## 2026-12-13 · F3, moldura e navegação

- [x] Lateral: logo do Vee, Mídia e Jogos, lugares com contagem e ícones de tipo coloridos; teclado (setas ou Tab) e o lugar ativo marcado
- [x] Perfil no pé da lateral abre um menu com Configurações; Esc fecha o menu
- [x] Fundo de grade com brilho que segue o ponteiro e scanlines nas boas-vindas e na abertura (desde "Abertura direta", só no primeiro uso ou em carga demorada)
- [x] Lista vazia, busca sem resultado e as listas vazias da busca de capa e dos jogos instalados
- [x] Erro de carga da conta e da biblioteca (difícil de provocar: confira se der)

## 2026-12-13 · F2, camadas e retorno

- [x] Diálogos (editor, busca de capa, jogos instalados, importar, abrir jogo, Configurações): título traduzido, Esc fecha, o foco volta para quem abriu, "Fechar diálogo" no X
- [x] Esc dentro de um diálogo aberto sobre a tela do item fecha só o diálogo
- [x] Editor: campo de imagem do pacote para capa e ícone (escolher e ajustar o corte, trocar, remover); colar com Ctrl+V entra sem recorte; buscar uma capa depois de remover mostra a nova
- [x] Tela do item: "Trocar capa" abre o campo num diálogo; o X remove a capa
- [x] Configurações: abas no topo, janela sem pular de altura, "Configurações salvas" como aviso no topo
- [x] Boas-vindas: ~~passos "Idioma" e "Perfil"~~ (agora são três: "Conexão fácil"); foto do perfil no campo de imagem
- [x] Busca de capa: colar uma imagem copiada do navegador aplica na hora

## 2026-12-13 · F1, peças básicas e campos

Crítico na janela: 6,8 de média, todos os achados corrigidos ou levados para `docs/FROG-UI.md`.

- [x] Editor de item: rótulos com cara de uma família só, ~~nota com "Limpar nota" (desativado sem nota)~~ (saiu em "Editor e capa horizontal"), Ano com setas, gêneros com até 4 sugestões, cor do jogo vazia mostrando "Sem cor"
- [x] Detalhe de um item: nota, estado e gêneros
- [x] Barra da biblioteca: busca com botão de limpar, botões da mesma altura; filtros com "Qualquer nota"
- [x] Configurações > Tema: escolher uma cor escura mostra o aviso e ~~"Padrão"~~ o botão de voltar ao padrão, dentro do campo desde "Editor e capa horizontal", volta à cor original sem o campo pular
- [x] Configurações > MCP: copiar o endereço, a chave e a configuração (o aviso "Copiado" aparece)
- [x] Seletor Mídia e Jogos na lateral: agora um par de opções (rádios), acende na cor do domínio
- [x] ~~Regressões aceitas até o frog-ui resolver (`docs/FROG-UI.md` #5 e #8)~~ resolvidas na F6. Antes: estrelas vazias com pouco contraste nas notas editáveis, e as amostras de cor lidas pelo código ("#a06bff") e não pelo nome
- [x] ~~Detalhe de uma série sem total: aparece "em andamento" em texto, sem barra animada~~ (trocado na F6: barra "em andamento" parada)
- [x] A conta do banco de dev ficou com Mídia em magenta e Jogos em verde (achado pelo crítico): volte ao padrão no Tema, se quiser

## 2026-12-13 · F0, fundação do frog-ui

Validada no app pelo dono, menos:

- [x] Texto sobre uma cor própria clara e outra escura (Configurações > Tema), no seletor de domínio, nos botões primários e no realce da lateral
- [x] No banco de dev entrou a biblioteca de exemplo (`scripts/critic/library.json`, 200 itens com uid `critic-*`). O backup automático da importação está na pasta de backups do app de dev

---

## Histórico

| Etapa | Validada em |
|---|---|
| F0 | 2026-12-13, no app, duas rodadas |
