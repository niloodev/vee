# Regras

## Código

1. Sem comentários. Exceção: JSDoc curto em API pública, hooks compartilhados e regra de negócio complexa.
2. Nomes que se explicam, sem abreviações.
3. Sem `any`. Os tipos saem do schema Zod.
4. Exports nomeados. `export default` só onde o Next ou a ferramenta exige.
5. Imports por alias (`@/`) e pelo barrel da pasta. Caminho relativo só dentro da própria unidade.
6. Ordem dos imports: externos, alias interno, relativos, com uma linha em branco entre os grupos.
7. Uma responsabilidade por arquivo, com os sufixos de `docs/ARCH.md`.
8. Cores, raios e durações só por token (`docs/DESIGN.md`).
9. Interface com as peças do frog-ui, sem brigar com ele: o que o pacote tem não se refaz, e não há CSS de remendo nem classe `.frog-*` (`docs/DESIGN.md`, Regra de ouro).
10. SQL só nos models e sempre parametrizado. A exceção é o Rust dos backups (`docs/ARCH.md`, Backups).
11. `useEffect` só para sincronizar com algo externo. Valor derivado se calcula no render.
12. Formatação é do Prettier; não discuta estilo em revisão.

## Escrita

| Onde | Idioma |
|---|---|
| Código, commits, branches, PRs, README, CHANGELOG | Inglês |
| Textos da interface, erros e `aria-label` | Inglês e pt-BR (`docs/ARCH.md`, Idiomas) |
| Respostas do servidor MCP | Inglês |
| `AGENTS.md`, `docs/`, agentes, skills e respostas | pt-BR |

- Nunca use o travessão (U+2014). Use ponto, vírgula, parênteses, `>` ou `-`.
- Tabelas e tópicos no lugar de prosa. Um fato em um lugar só; os outros linkam.
- Voz da interface: segunda pessoa, sentence case, sem emoji (detalhes no `HANDBOOK.md` do frog-ui, seção 11).
