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
| Exportar e importar JSON, backup do banco | existe; confiável na etapa 4 |
| Abrir jogos pelo app | etapa 5 |
| Capas por upload e busca na web | upload pronto; busca na etapa 6 |
| Servidor MCP local, leitura e escrita | etapa 7 |

**Fora de escopo** (só com decisão registrada em `docs/DECISIONS.md`): conta online, sincronização, servidor remoto, telemetria, mobile, tradução da interface, importação automática de bibliotecas (Steam, Playnite), atualização automática, preenchimento por IA, tempo de jogo medido, instalador para Linux e macOS.

## Glossário

| Termo | Significado | No código |
|---|---|---|
| Domínio | Media ou Games | `domain: "media" \| "games"` |
| Item | Qualquer título da biblioteca | `IItem`, união de `IMediaItem` e `IGameItem` |
| Módulo | Área da sidebar ligada a um domínio | `ModuleDescriptor` |
| Aba | Filtro dentro do módulo | `activeTabId` |
| Launcher | Link ou caminho que abre o jogo | `launcher` |
| Operator | O dono da instalação | `IAccount` |

## Media

Tipos: Series, Film, Podcast, Video series. Estados: `watching`, `backlog`, `completed`, `dropped`, `archived`.

- Progresso é `value` / `total` em `unit` (`eps`, `videos`, `min`). `total: 0` quer dizer em andamento, sem porcentagem.
- Film conta minutos: `value` assistidos, `total` de duração, `unit: "min"`.
- Os demais contam episódios. `epMinute` e `epDuration` guardam a posição dentro do episódio atual.
- Posição em minutos é contínua: passar da duração vai para o próximo episódio, e voltar do zero vai para o anterior. Chegar ao `total` marca `completed`.
- Cada passo dado nos controles grava minutos em `progress_log`, inclusive negativos ao voltar. Sem `epDuration`, não há minutos para contar.
- "Hours this month" soma os minutos desde o dia 1, no fuso da máquina.

## Games

Tipos: Native (executável) e Emulated (ROM por emulador). Estados: `installed`, `archived`.

- Jogo com `launcher` e instalado aparece como "Ready".

## Regras comuns

- `rating` vai de 0 a 5; 0 é "sem nota" e não entra na média.
- Item arquivado sai da grade da Library e continua no banco.
- `prevStatus` guarda o estado anterior ao arquivar, e Restore volta para ele.
- Título é obrigatório. `value` não passa de `total` quando há total.
- Arquivar um jogo limpa o `launcher`.
- `subtitle`, `playtime`, `installSize` e `installDir` existem no banco e não são editados pela interface.
