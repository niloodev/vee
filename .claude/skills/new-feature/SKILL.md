---
name: new-feature
description: Planeja e implementa uma mudança no Vee, camada por camada, com testes. Usar no começo de qualquer etapa do roadmap, feature ou correção em src/ ou src-tauri/ ("vamos fazer a etapa 1", "adiciona X", "corrige Y").
---
# Nova feature

## 1. Plano

1. Leia a linha e os achados da etapa em `docs/ROADMAP.md`, `docs/DOMAIN.md` e só as docs do assunto.
2. Está fora de escopo, contradiz `docs/DECISIONS.md` ou falta uma decisão de produto? **Pare e pergunte**, com opções e uma recomendação.
3. Mexe na tela? Leia a regra de ouro e o mapa Vee > frog-ui em `docs/DESIGN.md`, e o `HANDBOOK.md` do frog-ui. Peça do pacote primeiro, de cima para baixo (organismo, molécula, átomo).
4. Crie a branch a partir da `main` atualizada: `stage-N-nome` ou `tipo/nome-curto`.
5. Mudança grande: mostre o plano e espere a aprovação.

## 2. Implementação

Uma camada por vez, com os testes dela passando antes da próxima. Pule as que não se aplicam.

1. **Banco:** arquivo novo em `src-tauri/migrations/` e registro em `src-tauri/src/lib.rs` (nunca edite os existentes).
2. **Model:** schema Zod, tipos derivados, conversão e SQL parametrizado.
3. **Controller:** validação, envelope e erro no catálogo, em todos os idiomas. Teste o sucesso, a entrada inválida e a falha do model.
4. **Service e slice** do módulo: tratar `"error" in result`.
5. **Interface:** anatomia de `docs/ARCH.md`, com as peças do frog-ui; `src/shared/components` só para o que é do Vee. Textos em `X.messages.ts`. Estados vazio, carregando e erro.
6. **Permissão nativa:** a menor possível, seguindo o checklist de `docs/SECURITY.md`.
7. **Docs:** a doc dona do assunto, `CHANGELOG.md`, e `docs/DECISIONS.md` se houve decisão.

Correção de bug começa pelo teste que falha.

## 3. Próximo passo

Skill `verify`.
