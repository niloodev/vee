# Segurança

App local de um usuário. As entradas não confiáveis são o JSON importado, as imagens e, no futuro, o servidor MCP e o launcher.

## Controles

| Área | Controle | Onde |
|---|---|---|
| Permissões nativas | Lista explícita, só a janela `main` | `src-tauri/capabilities/default.json` |
| SQL | Só nos models, sempre com parâmetros `$n` | `src/core/models` |
| Entrada | Schema Zod no controller antes do banco | `src/core/controllers` |
| Segredos | Nenhum no repositório; `.env*` fora do git | `.gitignore` |

## Pontos abertos

| Ponto | Risco | Resolver em |
|---|---|---|
| `csp: null` no `tauri.conf.json` | Um script injetado teria acesso ao SQL do app | 0.5 |
| Dependências com alertas no `npm audit` | Correções conhecidas não aplicadas | 0.5 |
| `cover` aceita qualquer texto e vai para `url()` | Arquivo importado pode fazer o app buscar uma URL externa | 3 |
| `next dev` escuta em todas as interfaces e a versão 16.2.9 tem falhas conhecidas no servidor de desenvolvimento | Site visitado ou alguém na rede lê dados do projeto com o `npm run dev` aberto. Não afeta o app instalado | 0.5 |
| Importação sem limite de tamanho | Arquivo grande trava a interface | 3 |
| `mcpKey` gerada com `Math.random` e guardada em texto puro; a exportação leva a chave junto | Chave previsível ou vazada | 5 |

Nenhum servidor MCP existe ainda, então a chave hoje não protege nada.

## Checklist de mudança

1. Permissão nova no Tauri: a menor possível, com o motivo na PR.
2. Entrada nova: schema Zod com limites, e teste da entrada inválida.
3. Abrir processo ou URL (launcher): nunca por shell; validar esquema ou caminho e confirmar com o usuário o que veio de importação.
4. Servidor local: só em `127.0.0.1`, negar por padrão, comparar a chave em tempo constante, testar o acesso sem chave.
5. Dependência nova: `npm audit --omit=dev`.
