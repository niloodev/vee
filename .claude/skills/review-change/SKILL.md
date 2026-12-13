---
name: review-change
description: Roda em paralelo os revisores do Vee (nenhum edita o repositório; o ui-reviewer pode rodar o crítico na janela), só os da área tocada, e faz a triagem dos achados. Usar depois do ok do usuário no app, normalmente pelo /close-stage ("revisa a mudança").
---
# Revisar a mudança

## 1. Quais revisores

| Arquivos tocados | Revisor |
|---|---|
| `src/**`, `src-tauri/**`, configuração de build e testes | `quality-reviewer` |
| `src-tauri/**`, `core/models`, `core/controllers`, importação, launcher, MCP, dependências, CI | `security-reviewer` |
| Componentes, estilos, textos da interface | `ui-reviewer` |
| Docs, `.claude/`, scripts, ou qualquer comportamento documentado | `docs-reviewer` |

Fechamento de etapa: os quatro. Mudança só em docs: só o `docs-reviewer`.

## 2. Briefing

Os revisores não conhecem a conversa. Para cada um: objetivo em uma ou duas frases, arquivos alterados (`git diff main...HEAD --stat`), fluxos envolvidos e o que merece atenção. Não cole código.

## 3. Rodar

Lance todos **na mesma mensagem**. Se o tipo do agente não estiver registrado na sessão, use um agente genérico e mande-o ler `.claude/agents/<nome>.md`.

## 4. Triagem

1. Junte duplicados e ordene por gravidade.
2. Confirme cada achado lendo o código citado. Descarte falso positivo com uma linha de motivo.
3. Corrija os confirmados que são da etapa. Os antigos ou fora do escopo viram linha em "Achados abertos" do `docs/ROADMAP.md`.
4. Rode a skill `verify` de novo.
5. Mostre a tabela `revisor | severidade | arquivo:linha | achado | o que foi feito`.
