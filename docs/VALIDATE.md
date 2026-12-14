# Validar

O que o dono precisa conferir no app quando as etapas andam sem ele (decisão #68). Mais novo primeiro. Item substituído fica riscado, com a rodada que o trocou. Abra o app com `npm run dev` (banco de dev) ou `npm run dev:critic` (com a porta do crítico).

## 2026-12-14 · F7, assinatura retrô

- [ ] Barra de título: três pontos (diga se parecem botões: o crítico achou que sim), "vee · <aba>.sh", o caminho com o ponto aceso e os botões da janela; arrastar pela barra (inclusive pelo texto), duplo clique para maximizar, minimizar, maximizar e fechar
- [ ] Abertura: logo maior, linhas com "ok" aceso, barra com a porcentagem, sem o orbe de brilho; entra sozinha quando os dados ficam prontos
- [ ] Boas-vindas: lista com ícones e a linha "> ..." do perfil

## 2026-12-14 · F6, pacote do npm e pendências

- [ ] Nota: escolher de novo a estrela atual volta a "sem nota", no editor, na tela do item e no filtro; o botão "Limpar nota" continua para o teclado
- [ ] Destaques do painel com a capa de fundo e o texto legível sobre ela; o cartão inteiro abre o item, e só jogos que abrem pelo app têm o botão Jogar
- [ ] Grade, destaques e pôster da tela do item com a cor do jogo na borda e no brilho; na lista, um ponto na cor do jogo antes do nome
- [ ] Lista: clicar em qualquer lugar da linha abre o item; título longo cortado com reticências, inteiro ao parar o ponteiro
- [ ] Pôster da tela do item sem capa: iniciais com brilho
- [ ] Barra "em andamento" parada numa série sem total: diga se parece progresso (o crítico achou que sim); filme sem duração segue em texto
- [ ] Tipo do cartão ("NATIVO") na cor do jogo quando ele tem cor: diga se incomoda (`docs/FROG-UI.md` #27); uma cor de jogo escura mostra o aviso de contraste no editor
- [ ] Gêneros sugeridos embaixo do campo; amostras de cor com nome (leitor de tela)
- [ ] Ícone do jogo e avatar no recorte compacto, com Buscar (e Do programa) na barra do recorte; recortar de novo uma imagem já salva ou colada
- [ ] Diálogos devolvem o foco a quem abriu e começam no primeiro campo
- [ ] Barra da biblioteca alinhada pelo meio, com a mesma altura em todos os controles

## 2026-12-13 · F5, limpeza

- [ ] Barra, filtros e conteúdo alinhados a 1280 e a 1600; ~~os controles da barra da biblioteca com a mesma altura e o mesmo topo~~ (trocado na F6: alinhados pelo meio); tela do item mais estreita (64rem), com a barra dela alinhada
- [ ] Nada mudou de cor depois da saída dos tokens antigos (abertura, barra de título, logo, bordas dos jogos)

## 2026-12-13 · F4, biblioteca, item e painel

- [ ] Grade: cartões do pacote com estado, ícone do tipo, progresso, nota e borda na cor do jogo; abrir pelo título e voltar com o foco no cartão
- [ ] Lista: tabela com título, estado, progresso e nota, na mesma ordem da barra
- [ ] Filtros: gêneros num campo de escolha múltipla, tipo numa lista, nota mínima e anos com setas
- [ ] Paginação: números de página e o tamanho da página
- [ ] Painel: números com ícone na cor do tipo, destaques com a ação; ~~"Abrir" à parte só quando a ação é jogar~~ (trocado na F6: o cartão inteiro abre)
- [ ] Tela do item: tipo numa etiqueta (diferente do selo de estado), fatos do jogo, detalhes num cartão
- [ ] Fatos do jogo: "Não definida" apagado; filtro de um gênero que nenhum título tem mais continua visível e removível
- [ ] 1.000 itens sem travar (critério da etapa)
- [ ] ~~Regressões aceitas até o frog-ui resolver (`docs/FROG-UI.md` #21 e #24)~~ resolvidas na F6. Antes: destaques sem a capa de fundo, e os botões de grade ou lista sem a dica visível

## 2026-12-13 · F3, moldura e navegação

- [ ] Lateral: logo do Vee, Mídia e Jogos, lugares com contagem e ícones de tipo coloridos; teclado (setas ou Tab) e o lugar ativo marcado
- [ ] Perfil no pé da lateral abre um menu com Configurações; Esc fecha o menu
- [ ] Fundo de grade com brilho que segue o ponteiro e scanlines nas boas-vindas e na abertura
- [ ] Lista vazia, busca sem resultado e as listas vazias da busca de capa e dos jogos instalados
- [ ] Erro de carga da conta e da biblioteca (difícil de provocar: confira se der)

## 2026-12-13 · F2, camadas e retorno

- [ ] Diálogos (editor, busca de capa, jogos instalados, importar, abrir jogo, Configurações): título traduzido, Esc fecha, o foco volta para quem abriu, "Fechar diálogo" no X
- [ ] Esc dentro de um diálogo aberto sobre a tela do item fecha só o diálogo
- [ ] Editor: campo de imagem do pacote para capa e ícone (escolher e ajustar o corte, trocar, remover); colar com Ctrl+V entra sem recorte; buscar uma capa depois de remover mostra a nova
- [ ] Tela do item: "Trocar capa" abre o campo num diálogo; o X remove a capa
- [ ] Configurações: abas no topo, janela sem pular de altura, "Configurações salvas" como aviso no topo
- [ ] Boas-vindas: passos "Idioma" e "Perfil"; foto do perfil no campo de imagem
- [ ] Busca de capa: colar uma imagem copiada do navegador aplica na hora

## 2026-12-13 · F1, peças básicas e campos

Crítico na janela: 6,8 de média, todos os achados corrigidos ou levados para `docs/FROG-UI.md`.

- [ ] Editor de item: rótulos com cara de uma família só, nota com "Limpar nota" (desativado sem nota), Ano com setas, gêneros com até 4 sugestões, cor do jogo vazia mostrando "Sem cor"
- [ ] Detalhe de um item: nota, estado e gêneros
- [ ] Barra da biblioteca: busca com botão de limpar, botões da mesma altura; filtros com "Qualquer nota"
- [ ] Configurações > Tema: escolher uma cor escura mostra o aviso e "Padrão" volta à cor original sem o campo pular
- [ ] Configurações > MCP: copiar o endereço, a chave e a configuração (o aviso "Copiado" aparece)
- [ ] Seletor Mídia e Jogos na lateral: agora um par de opções (rádios), acende na cor do domínio
- [ ] ~~Regressões aceitas até o frog-ui resolver (`docs/FROG-UI.md` #5 e #8)~~ resolvidas na F6. Antes: estrelas vazias com pouco contraste nas notas editáveis, e as amostras de cor lidas pelo código ("#a06bff") e não pelo nome
- [ ] ~~Detalhe de uma série sem total: aparece "em andamento" em texto, sem barra animada~~ (trocado na F6: barra "em andamento" parada)
- [ ] A conta do banco de dev ficou com Mídia em magenta e Jogos em verde (achado pelo crítico): volte ao padrão no Tema, se quiser

## 2026-12-13 · F0, fundação do frog-ui

Validada no app pelo dono, menos:

- [ ] Texto sobre uma cor própria clara e outra escura (Configurações > Tema), no seletor de domínio, nos botões primários e no realce da lateral
- [ ] No banco de dev entrou a biblioteca de exemplo (`scripts/critic/library.json`, 200 itens com uid `critic-*`). O backup automático da importação está na pasta de backups do app de dev

---

## Histórico

| Etapa | Validada em |
|---|---|
| F0 | 2026-12-13, no app, duas rodadas |
