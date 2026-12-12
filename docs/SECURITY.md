# Segurança

App local de um usuário. As entradas não confiáveis são o JSON importado, as imagens e, no futuro, o servidor MCP e o launcher.

## Controles

| Área | Controle | Onde |
|---|---|---|
| Permissões nativas | Lista explícita, só a janela `main` | `src-tauri/capabilities/default.json` |
| SQL | Só nos models, sempre com parâmetros `$n` | `src/core/models` |
| Entrada | Schema Zod no controller antes do banco | `src/core/controllers` |
| CSP | Só conteúdo do próprio app; imagens também de `data:` e `blob:`. `style-src` aceita inline, e por isso o Tauri não injeta nonce nele | `src-tauri/tauri.conf.json` |
| Servidor de desenvolvimento | Só em `localhost` | `package.json` |
| Segredos | Nenhum no repositório; `.env*` fora do git | `.gitignore` |

## Pontos abertos

| Ponto | Risco | Resolver em |
|---|---|---|
| `cover` aceita qualquer texto e vai para `url()` | Arquivo importado pode apontar para uma URL externa. A CSP já bloqueia o acesso; falta recusar o valor | 2 |
| Importação sem limite de tamanho | Arquivo grande trava a interface | 4 |
| `mcpKey` gerada com `Math.random` e guardada em texto puro; a exportação leva a chave junto | Chave previsível ou vazada | 4 (exportação) e 7 |

Nenhum servidor MCP existe ainda, então a chave hoje não protege nada.

## Checklist de mudança

1. Permissão nova no Tauri: a menor possível, com o motivo na PR.
2. Entrada nova: schema Zod com limites, e teste da entrada inválida.
3. Abrir processo ou URL (launcher): nunca por shell; validar esquema ou caminho e confirmar com o usuário o que veio de importação.
4. Servidor local: só em `127.0.0.1`, negar por padrão, comparar a chave em tempo constante, testar o acesso sem chave.
5. Dependência nova: `npm audit --omit=dev`.
6. Origem externa nova: entra na CSP com o domínio exato e o motivo na PR. A CSP só vale no app compilado: teste com `npm run tauri build -- --no-bundle`, não no `npm run dev`.
