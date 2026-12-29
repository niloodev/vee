# Domínio

## Escopo

Um usuário só, o dono da máquina ("operator" na interface). Sem login e sem papéis.

| Na v1 | Estado |
|---|---|
| Biblioteca de Media e de Games com estatísticas e destaques | pronto |
| Perfil e cores por domínio | pronto |
| Abas, busca, filtros e ordenação | pronto |
| Detalhes, criar, editar e excluir | pronto |
| Progresso com histórico e horas do mês | pronto |
| Exportar e importar JSON, backup do banco | pronto |
| Restaurar um backup pelo app (decisão #111) | pronto |
| Backup diário numa pasta escolhida, desligado por padrão (decisão #110) | pronto |
| Abrir jogos pelo app | pronto |
| Atalhos do Windows para os jogos (decisão #112) | pronto |
| Continuar aberto perto do relógio (decisão #113) | pronto |
| Capas (vertical e horizontal, decisão #87) e ícones por upload, colando e por busca na web | pronto (Podcast e Video series só pelo navegador) |
| Servidor MCP local, leitura e escrita | pronto |
| Interface em inglês e pt-BR | pronto |
| Recorte de imagens e cor por jogo | pronto |
| Escolher jogo instalado e usar o ícone do programa | pronto |
| Menus de contexto, também por um botão nos cartões e na lista (decisão #89) | pronto |
| Atualização pelo GitHub, com aviso e só depois do sim (decisão #90) | pronto |
| Integração com o Stremio, só leitura e desligada por padrão (decisões #93 a #99) | pronto |
| Integração com a Steam, só leitura e desligada por padrão (decisões #93 a #103) | pronto |
| Integração com o RecompLauncher, só leitura e desligada por padrão (decisões #106 e #107) | pronto |
| Chaves com passo a passo e conexão nas boas-vindas (decisões #95, #104 e #105) | pronto |

**Fora de escopo** (só com decisão registrada em `docs/DECISIONS.md`): conta online do Vee, sincronização entre máquinas, escrita em serviços de fora, servidor remoto, telemetria, mobile, importação automática de outras bibliotecas, como a do Playnite (menos as integrações abaixo), preenchimento por IA, tempo de jogo medido pelo Vee, instalador para Linux e macOS.

## Glossário

| Termo | Significado | No código |
|---|---|---|
| Domínio | Media ou Games | `domain: "media" \| "games"` |
| Item | Qualquer título da biblioteca | `IItem`, união de `IMediaItem` e `IGameItem` |
| Módulo | Área da sidebar ligada a um domínio | `ModuleDescriptor` |
| Aba | Filtro dentro do módulo | `activeTabId` |
| Launcher | Programa ou link `steam://` que abre um jogo. Numa ROM, é o emulador | `launcher` |
| Argumentos | Linha de argumentos do launcher. Numa ROM, leva o caminho dela, entre aspas | `launcherArgs` |
| Operator | O dono da instalação | `IAccount` |

### Termos da interface

| Inglês | pt-BR |
|---|---|
| Operator | Operador |
| Watching, Backlog, Completed, Dropped, Archived | Assistindo, Na fila, Concluído, Abandonado, Arquivado |
| Installed, Not installed, Ready | Instalado, Não instalado, Pronto |
| Launch (iniciar o jogo), Open (ver a página) | Jogar, Abrir |
| Rating, Notes | Nota, Anotações |
| Restore | Restaurar |

## Media

Tipos: Series, Film, Podcast, Video series. Estados: `watching`, `backlog`, `completed`, `dropped`, `archived`.

- Progresso é `value` / `total` em `unit` (`eps`, `videos`, `min`). `total: 0` quer dizer em andamento, sem porcentagem.
- Film conta minutos: `value` assistidos, `total` de duração, `unit: "min"`.
- Os demais contam episódios. `epMinute` e `epDuration` guardam a posição dentro do episódio atual.
- Posição em minutos é contínua: passar da duração vai para o próximo episódio, e voltar do zero vai para o anterior. Chegar ao `total` marca `completed`.
- Cada passo dado nos controles ou pelo `log_progress` do MCP grava minutos em `progress_log`, inclusive negativos ao voltar. Sem `epDuration`, nada é contado.
- A sincronização de um serviço também grava, sem negativos e só até o que cabe entre duas leituras. O que já estava visto antes de conectar não conta (decisão #94).
- Voltar ao zero um título `completed` o leva para `backlog`.
- "Hours this month" soma os minutos desde o dia 1, no fuso da máquina.

## Games

Sem tipos: todo jogo é um jogo (decisão #108). Estados: `installed`, `uninstalled`, `archived`. Só o instalado abre.

- Jogo com `launcher` e instalado aparece como "Ready" e pode ser aberto.
- Um jogo emulado de antes da migration 15, ou de uma exportação da versão 1, vira comum: o emulador passa a ser o launcher, e a ROM entra nos argumentos. O que o jogo não tinha vinha das Configurações: a migration usa o de lá, e a importação, que não o conhece, mantém o do jogo que já está na biblioteca. Num jogo novo, falta escolher.
- `color` é a cor escolhida para o jogo, em `#rrggbb`; vazia, vale a borda comum.
- Escolher um programa preenche ícone e capa (e o título, se veio da lista), só onde está vazio ou onde o Vee preencheu nesta mesma edição. Os argumentos acompanham o programa (decisão #61).
- A busca acha um jogo pelo título, pelo gênero e pela plataforma.
- Abrir grava `lastPlayed`. O Vee não mede o tempo de jogo: `playtime`, em minutos, vem da Steam ou do RecompLauncher.

## Integrações

O que vale para todo serviço está nas decisões #93 a #105.

**O que a pessoa pôs é dela.** Uma sincronização nunca troca capa, capa horizontal, ícone, cor, título, texto, gêneros, ano, nota, anotações nem outro campo escrito ou mudado no Vee: ela só preenche o que está vazio, ou melhora o que o próprio Vee pôs de uma fonte reserva e ninguém mexeu (decisão #103). O que muda sozinho é o progresso (ou as horas e a última vez) e o estado, pelas regras abaixo. O total de episódios que a pessoa digitou também fica, até ela passar dele.

| Do Stremio | No Vee |
|---|---|
| Título salvo ou assistido | Entra: Series ou Film. O que só foi aberto por uns instantes aparece na prévia, desmarcado |
| Último vídeo aberto e o minuto | `value` são os episódios antes dele (ou até ele, se já foi visto), sem contar os especiais; um episódio marcado como visto mais adiante vale mais. `epMinute` é o minuto |
| Filme | `value` é o minuto; visto por inteiro é `completed` |
| Só salvo, sem progresso | `backlog` |

- **Quem manda no progresso:** enquanto a pessoa não mexe no Vee, o item vai aonde o Stremio for, até para trás. Se ela mexeu, o Stremio só o leva adiante.
- Rever um título concluído não o reabre, e um arquivado continua arquivado. Uma série concluída só volta para `watching`, com o total novo, quando a pessoa vê um episódio que não existia.
- Abrir um especial, ou um vídeo que a ficha não conhece, nunca leva o item para trás.
- Ao ligar com um item que já existe (mesmo tipo, mesmo nome, sem contar acento, caixa e pontuação, e ano com até 1 de diferença), só os campos vazios são preenchidos, e o progresso só muda se o Stremio estiver adiante.
- "Abrir no Stremio" aparece no menu e na tela de todo item ligado: abre o programa ou, sem ele, o site.

| Da Steam | No Vee |
|---|---|
| Jogo instalado neste computador | Entra como `installed`, com `steam://rungameid/<id>` |
| Jogo da conta que não está instalado | Só com o login ou com uma chave da pessoa (decisão #104): entra como `uninstalled` |
| Horas e última vez | `playtime` e `lastPlayed`: vale o maior entre o Vee, os arquivos locais e a conta, e nunca diminui |
| Ficha | Nome, descrição, gêneros (as 5 marcações mais usadas), desenvolvedora, publicadora, ano, ícone e capas da loja, no idioma do Vee |

- **Sem login nem chave**, o Vee lê a Steam deste computador: a conta em uso, ou outra que já entrou aqui. Um jogo que entrou e foi desinstalado continua recebendo as horas.
- Com o disco dos jogos desconectado, ou um arquivo da Steam que não pôde ser lido, o estado fica como estava: só uma leitura certa diz que um jogo saiu.
- Instalar ou desinstalar na Steam troca o estado, e um arquivado continua arquivado (muda o `prevStatus`). Um jogo que a pessoa abre por outro launcher não muda de estado.
- A ligação com um item que já existe é pelo id no launcher, qualquer que seja o ano, ou, num jogo que nem a Steam nem o RecompLauncher abrem, pelo nome, com até 1 ano de diferença. Só os campos vazios são preenchidos, inclusive o launcher.
- Entrar na conta, ou pôr uma chave, depois de já ter importado pergunta de novo o que entra: a lista cresce.
- As horas de jogo, de qualquer serviço, não entram em "Hours this month", que é só de mídia.

| Do RecompLauncher | No Vee |
|---|---|
| Jogo instalado | Entra como `installed` e abre por `recomplauncher.exe --play <id>` |
| Jogo removido que foi jogado | Entra como `uninstalled`, com as horas. Sem tempo jogado, aparece na prévia, desmarcado |
| Horas e última vez | As regras da Steam: vale o maior, e nunca diminui. Só conta o que foi aberto pelo RecompLauncher |
| Ficha | Nome do jogo (não o do projeto), descrição, gêneros, desenvolvedora, publicadora e ano do catálogo dele, em inglês; ícone e capas do site. Sem ficha, entra com o nome do jogo (ou, se o catálogo não o diz, o do projeto) e o resumo do projeto; um jogo que não está no catálogo, só com o nome e as horas |

- Sem o programa neste computador, ou com a biblioteca dele ilegível, nada muda no Vee. Sem o catálogo, as horas e o estado continuam, e a ficha é pedida de novo depois.
- O programa que mudou de pasta é trocado nos jogos ligados na sincronização seguinte.
- Instalar ou remover troca o estado só do jogo que abre por ele. A ligação com um item que já existe é pelo id no comando ou, num jogo que nem ele nem a Steam abrem, pelo nome, com até 1 ano de diferença (decisão #107).
- Um projeto que traz vários jogos entra como um item só.

## Regras comuns

- `rating` vai de 0 a 5, de 0,5 em 0,5 (decisão #115); 0 é "sem nota" e não entra na média.
- Item arquivado sai da grade da Library e, em Media, das abas de tipo, e continua no banco: aparece só em Archived, onde os filtros ainda funcionam.
- `prevStatus` guarda o estado anterior ao arquivar, e Restore volta para ele.
- Título é obrigatório. `value` não passa de `total` quando há total.
- Arquivar um jogo mantém o `launcher`, que só volta a abrir depois de restaurado.
- Só um jogo com `launcher` pode ganhar um atalho do Windows. O de um jogo arquivado, não instalado, sem launcher ou que não existe mais abre a janela do Vee com o motivo.
- `subtitle`, `playtime` (mostrado na tela do jogo), `installSize` e `installDir` existem no banco e não são editados pela interface.
