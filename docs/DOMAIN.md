# Domínio

## Escopo

Um usuário só, o dono da máquina ("operator" na interface). Sem login e sem papéis.

| Na v1 | Estado |
|---|---|
| Biblioteca de Media e de Games com estatísticas e destaques | pronto |
| Perfil, cores por domínio, exportar e importar JSON | pronto (importação: etapa 3) |
| Abas por estado e tipo | etapa 1 |
| Detalhes, criar, editar e excluir | etapa 2 |
| Abrir jogos pelo app | etapa 4 |
| Servidor MCP local | etapa 5 |

**Fora de escopo** (só com decisão registrada em `docs/DECISIONS.md`): conta online, sincronização, servidor remoto, telemetria, mobile, tradução da interface, importação automática de bibliotecas (Steam, Playnite).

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

## Games

Tipos: Native (executável) e Emulated (ROM por emulador). Estados: `installed`, `archived`.

- Jogo com `launcher` e instalado aparece como "Ready".

## Regras comuns

- `rating` vai de 0 a 5; 0 é "sem nota" e não entra na média.
- Item arquivado sai da grade da Library e continua no banco.
- `prevStatus` existe para voltar ao estado anterior ao desarquivar (ainda não usado).
- Título é obrigatório.

Regras do protótipo para a etapa 2: arquivar um jogo limpa o `launcher`, e terminar um episódio passa para o próximo.
