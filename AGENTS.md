# Vee

Biblioteca e diário pessoal de mídia e jogos: app desktop local, offline e com visual retrô CRT. Estado: 1.1.0 (ver `docs/ROADMAP.md`).

Stack: Tauri 2 + Next 16 (export estático) + React 19, TypeScript strict, Tailwind 4, design system frog-ui, Zustand, Zod, SQLite.

## Onde está cada coisa

| Preciso de... | Leia |
|---|---|
| Camadas, anatomia das unidades, Definition of Done | `docs/ARCH.md` (sempre carregado) |
| Regras de código e de escrita | `docs/RULES.md` (sempre carregado) |
| Regra de ouro do frog-ui, tokens, mapa Vee > frog-ui, crítico visual | `docs/DESIGN.md` (sempre carregado) |
| Escopo, glossário, estados e invariantes | `docs/DOMAIN.md` |
| O que vem agora e o histórico | `docs/ROADMAP.md` |
| Por que algo é assim | `docs/DECISIONS.md` |
| Permissões, SQL, importação, MCP | `docs/SECURITY.md` |
| Instalador, versão, local dos dados | `docs/DEPLOY.md` |
| O que falta o dono conferir na tela | `docs/VALIDATE.md` |
| O que o frog-ui precisa ganhar (o Vee não mexe nele) | `docs/FROG-UI.md` |
| O que cada peça do frog-ui faz | `node_modules/@niloodev/frog-ui/HANDBOOK.md` e os `.d.ts` de `dist` |

Leia a doc do assunto antes de mexer nele.

## Next.js

Esta versão tem mudanças incompatíveis com o que você conhece. Leia o guia em `node_modules/next/dist/docs/` antes de escrever código que use API do Next. Como o build é export estático, não há Server Actions, rotas de API nem renderização em runtime.

## Comandos

**O app roda no Windows, não no WSL** (a janela sem moldura e o WebView2 dependem dele). Linux só aparece no CI do front. Node 26 (`.nvmrc`): confira `node -v` antes, o padrão da máquina pode ser outro.

```bash
npm run dev       # app desktop (Tauri + Next)
npm run dev:next  # só o front; sem SQLite, para na tela de erro da conta
npm run dev:critic  # app de dev com a porta de depuração para o crítico (`docs/DESIGN.md`)
npm run sync:frog   # empacota o frog-ui do WSL em vendor/ e instala; só o dono roda (decisão #69)
npm run check     # lint, formato, tipos, testes e build
npm run format    # Prettier
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test  # em src-tauri, depois do build do front
```

## Fluxo por etapa

1. Pegue a etapa em `docs/ROADMAP.md` e crie a branch `stage-N-nome` (migração para o frog-ui: `frog-N-nome`; fora do roadmap: `feat/`, `fix/`, `docs/`, `chore/`).
2. Skill `new-feature`: plano curto e implementação por camada, com testes.
3. Skill `verify`. Se a tela mudou, o `ui-reviewer` roda o crítico do Impeccable e todos os achados são corrigidos. Depois **pare e peça a validação do usuário no app**. Os outros revisores só rodam depois do ok.
4. Com o ok, comando `/close-stage`: revisores em paralelo, correções, registro nas docs e commit.
5. Skill `pr-review` na branch inteira antes de cada push. Push e PR só quando o usuário pedir; o merge é dele.

## Regras duras

- Docs mudam no mesmo commit do comportamento que descrevem. Todo comportamento novo tem teste.
- Conventional Commits em inglês (`feat`, nunca `feature`), nunca direto na `main`.
- O autor é a pessoa: sem assinatura nem menção a ferramentas de IA em commits, branches, PRs ou código.
- Nada do "Fora de escopo" de `docs/DOMAIN.md` sem decisão registrada. Pedido que contradiz `docs/DECISIONS.md`: pare e pergunte.
