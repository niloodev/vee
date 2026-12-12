---
description: Fecha a etapa atual do Vee depois da validação do usuário - checagens, revisores em paralelo, correções, registro nas docs e commit
argument-hint: "[número da etapa]"
---
Feche a etapa $ARGUMENTS do Vee.

**Portão:** só siga se o usuário já validou esta etapa no app, nesta conversa. Se não, pare e peça a validação.

1. **Checagens:** skill `verify`. Tudo verde antes de seguir.
2. **Revisão:** skill `review-change` com os quatro revisores, correções e checagens de novo. Se uma correção mudou algo visível, peça uma nova validação.
3. **Registro:**
   - `docs/ROADMAP.md`: estado da etapa (`✅`; fica `◐` se algum critério, como o CI, ainda depende do push), linha no histórico com data, vereditos e pendências, e achados resolvidos removidos.
   - `docs/DECISIONS.md`: decisões tomadas na etapa.
   - `CHANGELOG.md`: o que o usuário percebe, em `[Unreleased]`.
4. **Commit:** Conventional Commits em inglês, um por mudança lógica, corpo em tópicos e uma linha `Docs:` com as docs tocadas. Autor é a pessoa, sem assinatura de IA.
5. **Entrega:** rode a skill `pr-review` na branch inteira contra a `main` (se não estiver instalada, avise) e corrija o que o usuário aprovar, rodando `verify` de novo e commitando as correções. **Pare e pergunte** antes do push e da PR. Nunca faça o merge.
6. **Resumo:** vereditos, o que foi corrigido, o que ficou pendente e a próxima etapa.
