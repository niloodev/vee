# Segurança

App local de um usuário. As entradas não confiáveis são o JSON importado (inclusive o launcher dentro dele), os atalhos, os arquivos da Steam, os ícones de programas, as imagens (também as coladas), as respostas da busca de imagens e os pedidos do servidor MCP.

## Controles

| Área | Controle | Onde |
|---|---|---|
| Permissões nativas | Plugins em lista explícita, só a janela `main`. Os comandos próprios do app não passam por ela: cada um valida o que recebe | `src-tauri/capabilities/default.json` |
| SQL | Só nos models, sempre com parâmetros `$n` | `src/core/models` |
| Entrada | Schema Zod no controller antes do banco | `src/core/controllers` |
| CSP | Só conteúdo do próprio app; imagens também de `data:` e `blob:`. `style-src` aceita inline, e por isso o Tauri não injeta nonce nele | `src-tauri/tauri.conf.json` |
| Servidor de desenvolvimento | Só em `localhost` | `package.json` |
| Imagens de item e avatar | Só `data:` PNG, JPEG, WebP ou GIF, até 3 MB; URL externa e SVG são recusados. Arquivo escolhido, colado ou buscado: até 20 MB e 50 milhões de pixels antes de decodificar | `imageSchema` em `items.schemas.ts`, `readImage` em `shared/utils` |
| Importação | Até 200 MB, cada item validado pelo schema, prévia antes de gravar e backup antes de mudar | `src/modules/library/services/transfer` |
| Abrir jogos | Sem shell, argumentos separados; só `.exe` em letra de unidade ou `steam://run`, `rungameid` e `launch` com número. Launcher de fora (importado ou com argumentos de atalho) pede confirmação, mesmo editado em parte | `src-tauri/src/launcher.rs`, `launchRules.ts` |
| Navegador | A janela só escolhe as palavras; o endereço da busca é montado no Rust. Imagem colada é recodificada por `readImage` (sem recorte; limites na linha de imagens) | `src-tauri/src/browser.rs` |
| Programas instalados | Só leitura, só em letra de unidade, e a lista pula unidades de rede. Atalho com argumentos nasce sem confiança e pede confirmação. O `.lnk` é lido sem ser resolvido, para não tocar na rede, e o destino passa pelas regras de abrir jogos. Arquivos da Steam têm limite de tamanho e o id só aceita dígitos | `src-tauri/src/installed.rs`, `shell.rs`, `steam.rs` |
| Rede | Só a busca de imagens, ao clicar, e só para TMDB, SteamGridDB, Steam e TVmaze, inclusive nos redirecionamentos. Imagens de outro endereço são recusadas, e a escolhida é recodificada | `capabilities/default.json`, `core/models/covers` |
| Servidor MCP | Desligado por padrão, só em `127.0.0.1:2215`. Chave de 256 bits por cabeçalho, comparada em tempo constante; `Host` só de loopback, `Origin` recusado, corpo até 1 MB. Não exclui nem toca em launcher, emulador, argumentos ou imagens | `src-tauri/src/mcp.rs`, `modules/mcp/tools` |
| Segredos | Nenhum no repositório; `.env*` fora do git | `.gitignore` |
| Porta de depuração do crítico | Só em `npm run dev:critic`, com o banco de dev, em `127.0.0.1:9222`. Nunca entra na config do instalador | `scripts/critic/dev.mjs` |
| Design system local | O `.tgz` do frog-ui é feito pelo `sync:frog` a partir do repositório do autor, nunca baixado de fora | `scripts/sync-frog.mjs` |

## Pontos abertos

| Ponto | Risco | Situação |
|---|---|---|
| Chaves do MCP, TMDB e SteamGridDB em texto puro no banco | Quem lê a conta do Windows ou um backup lê as chaves. Não saem na exportação | aceito |
| Porta 9222 aberta durante o `dev:critic` | Qualquer programa da máquina controla a janela de dev enquanto ela está aberta, inclusive chamando o `invoke` com as permissões dela (SQL, launcher, rede). Não é privilégio novo para um processo local, e páginas web não alcançam a porta. O banco de dev não tem dados reais | aceito, só em dev |
| Instalador sem assinatura de código | O Windows avisa ao instalar; a página da release traz o SHA-256 | aceito |

## Checklist de mudança

1. Permissão nova no Tauri: a menor possível, com o motivo na PR.
2. Entrada nova: schema Zod com limites, e teste da entrada inválida.
3. Abrir processo ou URL (launcher): nunca por shell; validar esquema ou caminho e confirmar com o usuário o que veio de importação.
4. Servidor local: só em `127.0.0.1`, negar por padrão, comparar a chave em tempo constante, testar o acesso sem chave.
5. Dependência nova: `npm audit --omit=dev`.
6. Origem externa nova: entra em `http:default` com o endereço exato e uma decisão registrada; a CSP não muda. A CSP só vale no app compilado: teste com `npm run tauri build -- --no-bundle`, não no `npm run dev`.
