---
name: verify
description: Roda todas as checagens do Vee e confere a consistência do diff, relatando o resultado de cada passo. Usar depois de implementar, antes da validação do usuário, ou quando pedirem "está verde?", "roda as checagens".
---
# Verificar

Rode todos os passos, mesmo se um falhar. **Nunca relate sucesso de um passo que não rodou.** Não conserte nada em silêncio: relate.

## 1. Checagens

| Passo | Comando |
|---|---|
| Node | `node -v` igual ao `.nvmrc` |
| Front | `npm run check` (lint, formato, tipos, testes, build) |
| Rust, se `src-tauri` mudou | em `src-tauri`: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` e `cargo test` |

Um build do front não prova que o app abre. Se a mudança toca banco, janela ou permissões, rode `npm run dev` e confira. Ele usa um banco separado; o app compilado usa o **real do usuário** (`docs/DEPLOY.md`). Mudança na CSP só aparece no app compilado.

## 2. Consistência do diff

- Comportamento novo tem teste, incluindo o caminho de erro.
- Docs e `CHANGELOG.md` mudaram junto.
- Nenhum arquivo que não pertence à mudança.

## 3. Relatório

Tabela `Passo | Resultado (ok, falhou, não rodou) | Nota` e a lista de problemas.

Tudo verde: diga ao usuário o que mudou e dê um roteiro curto para testar no app, com os casos difíceis. **Pare e espere o ok** antes de `/close-stage`.
