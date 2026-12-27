# Segurança

App local de um usuário. As entradas não confiáveis são o JSON importado (inclusive o launcher dentro dele), os atalhos, os arquivos da Steam e do RecompLauncher, os ícones de programas, as imagens (também as coladas), as respostas da busca de imagens, o que vem das contas conectadas (biblioteca, addons e imagens do Stremio; jogos, fichas e a página de login da Steam; imagens do RecompLauncher), o `latest.json` da atualização e os pedidos do servidor MCP.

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
| Navegador | A janela só escolhe as palavras; o endereço da busca é montado no Rust, e as páginas das chaves são três endereços fixos. Imagem colada é recodificada por `readImage` (sem recorte; limites na linha de imagens) | `src-tauri/src/browser.rs` |
| Programas instalados | Só leitura, só em letra de unidade, e a lista pula unidades de rede. Atalho com argumentos nasce sem confiança e pede confirmação. O `.lnk` é lido sem ser resolvido, para não tocar na rede, e o destino passa pelas regras de abrir jogos. Arquivos da Steam têm limite de tamanho e o id só aceita dígitos | `src-tauri/src/installed.rs`, `shell.rs`, `steam.rs` |
| Rede | Três saídas: a consulta de atualização e as integrações (abaixo), e a busca de imagens, ao clicar, com o teste de uma chave de capa, ao colar ou confirmar (o que não tem cara de chave não sai do Vee), e só para TMDB, SteamGridDB, Steam, Cinemeta e TVmaze, inclusive nos redirecionamentos. Imagens de outro endereço são recusadas, e a escolhida é recodificada | `capabilities/default.json`, `core/models/covers` |
| Integrações | Desligadas até a pessoa conectar, e só leitura. Quem fala com o serviço é o Rust: a janela pede por título e nunca recebe o acesso salvo da conta nem o endereço de um addon ou da imagem dele. Tudo tem limite de tamanho e de tempo, e o que chega à janela passa por schema | `src-tauri/src/stremio.rs`, `steam_web.rs`, `recomp.rs`, `remote.rs`, `core/models/stremio`, `steam`, `recomp` |
| Endereços que vêm de uma conta | Um addon do Stremio fica onde a pessoa quiser: só HTTPS, e só na internet pública, conferido no nome resolvido e em cada redirecionamento, sem proxy nem `Referer`. A imagem precisa ter a assinatura de um formato aceito e é recodificada | `src-tauri/src/remote.rs` |
| Login da Steam | A página é a da própria Steam, numa janela à parte, com perfil próprio, que só navega em HTTPS por `steampowered.com` e `steamcommunity.com`, sem baixar nada nem abrir outra janela. Ela não está nas permissões, e todo comando do app recusa janela que não seja a `main`. O Vee lê dessa página só o id da conta e o token da sessão, que não chega à janela principal; a senha, nunca. O título da janela mostra o domínio da página, e ela não consegue pedir câmera, local nem avisos. Desconectar, ou desistir do primeiro login, apaga o token e o perfil. No lugar do login, a pessoa pode usar uma chave dela: passa pela janela só ao ser digitada, é testada e vai para o cofre do Windows | `src-tauri/src/steam_web.rs`, `lib.rs` |
| Arquivos da Steam | Só leitura e com limite de tamanho: contas usadas neste computador, horas e jogos instalados. O id da conta só aceita 17 dígitos na faixa da Steam, e vira número antes de entrar num caminho; o de um jogo, até 10 dígitos | `src-tauri/src/steam.rs` |
| Arquivos do RecompLauncher | Só leitura e com limite de tamanho: `library.json` e o catálogo. O `account.json`, com o acesso à conta da pessoa, nunca é aberto. O programa vem do registro do link `recomplauncher://`, e só vale com o nome certo e em letra de unidade que não seja de rede. O id do jogo, que vai para o comando e para o link, começa por letra ou número e só aceita letras, números, `-` e `_`: nunca parece uma opção. O Vee monta o comando e não pede confirmação; se o item já tinha launcher ou argumentos, só o caminho do programa é corrigido, sem ganhar confiança. As imagens são só de `https://recompstore.com`, sem redirecionamento, e recodificadas | `src-tauri/src/recomp.rs` |
| Acesso às contas | No Gerenciador de Credenciais do Windows, fora do banco, dos backups, da exportação e dos logs; o app de desenvolvimento guarda o dele à parte. O nome (no Stremio, o e-mail) e o id da conta ficam no banco e nos backups, não na exportação. Cancelar a conexão invalida o código, e desconectar apaga o acesso antes de tudo | `src-tauri/src/vault.rs`, `integrations/services/session.ts` |
| Atualização | Consulta por HTTPS ao abrir e a cada 24 h, que se desliga em Configurações > Sobre e não leva dado da pessoa. Nada é baixado sem clique. O instalador só roda com a assinatura da chave do Vee, feita para a versão anunciada; versão fora do SemVer é recusada, e as novidades têm limite de tamanho e aparecem como texto. Sem endereço ou sem chave pública, não consulta; um build de desenvolvimento só aceita um servidor em `127.0.0.1` | `tauri.conf.json`, `src-tauri/src/updates.rs`, `core/models/updates` |
| Chave de assinatura | A privada fica com o dono e no ambiente `release` do GitHub. Quem protege o ambiente (tags `v*` e a aprovação do dono) é a configuração dele, feita à mão (`docs/DEPLOY.md`). Só o passo que assina a vê, num job que não compila nem roda scripts de instalação; o manifesto é conferido com a chave pública antes do rascunho | `.github/workflows/release.yml`, `scripts/release` |
| Servidor MCP | Desligado por padrão, só em `127.0.0.1:2215`. Chave de 256 bits por cabeçalho, comparada em tempo constante; `Host` só de loopback, `Origin` recusado, corpo até 1 MB. Não exclui nem toca em launcher, argumentos ou imagens | `src-tauri/src/mcp.rs`, `modules/mcp/tools` |
| Segredos | Nenhum no repositório; `.env*` e `*.key` fora do git | `.gitignore` |
| Porta de depuração do crítico | Só em `npm run dev:critic`, com o banco de dev, em `127.0.0.1:9222`. Nunca entra na config do instalador | `scripts/critic/dev.mjs` |
| Design system | O frog-ui vem do npm, do escopo do autor (`@niloodev`), com versão travada no `package-lock.json` e `npm ci` no CI | `package.json` |

## Pontos abertos

| Ponto | Risco | Situação |
|---|---|---|
| Chaves do MCP, TMDB e SteamGridDB em texto puro no banco | Quem lê a conta do Windows ou um backup lê as chaves. Não saem na exportação | aceito |
| Um endereço IPv6 global da rede de casa, ou o IP público do roteador, conta como internet pública | Um addon malicioso da própria conta conseguiria pedir uma página ali. A resposta só chega à janela se tiver o formato de uma ficha ou de uma imagem | aceito |
| Desconectar apaga a chave deste computador, mas não encerra a sessão no Stremio nem na Steam, nem cancela uma chave que a pessoa criou, o que se faz na página dela | Quem copiou a chave antes continua lendo a conta | aceito: encerrar poderia derrubar a sessão do navegador da pessoa |
| O perfil da janela da Steam guarda a sessão em arquivo, com a proteção do WebView2 | Outro programa da mesma pessoa consegue usar essa sessão, como a de qualquer navegador | aceito: é o que evita pedir o login todo dia. Desconectar apaga |
| Quem lê a conta do Windows lê o Gerenciador de Credenciais | Outro programa da mesma pessoa consegue ler o acesso salvo | aceito: é o cofre do sistema, e não vai junto num backup do banco |
| Porta 9222 aberta durante o `dev:critic` | Qualquer programa da máquina controla a janela de dev enquanto ela está aberta, inclusive chamando o `invoke` com as permissões dela (SQL, launcher, rede). Não é privilégio novo para um processo local, e páginas web não alcançam a porta. O banco de dev não tem dados reais, mas uma conta conectada nele sim: a janela lê a biblioteca dela (a chave não sai) | aceito, só em dev; desconecte ao terminar |
| Instalador sem assinatura de código | O Windows avisa ao instalar; a página da release traz o SHA-256. A chave da atualização não muda isso | aceito |
| Chave da atualização perdida | Nenhum Vee instalado se atualiza mais sozinho: é preciso instalar à mão uma versão com a chave nova | aceito, com cópia fora do PC (`docs/DEPLOY.md`) |
| Quem envia uma tag pode mudar o `release.yml` dela | Com a credencial de push do dono, dava para usar ou copiar a chave de assinatura | coberto pela aprovação no ambiente `release` e pela regra de tags (`docs/DEPLOY.md`) |
| O job que assina confia no instalador que veio do job que compila | Uma dependência comprometida no build teria o binário dela assinado. Separar os jobs protege a chave, não o conteúdo | aceito; versões travadas nos lockfiles |
| O `latest.json` e o instalador vão inteiros para a memória | Quem controla a release conseguiria travar o app | aceito |
| Chave da atualização vazada | Quem também publicar uma release no repositório instala o que quiser nas máquinas | aceito; ao suspeitar, trocar a chave e avisar na página de releases |
| Os argumentos de um launcher não são verificados, e podem apontar para um caminho de rede | Um arquivo importado faria o programa abrir um endereço de outra máquina, que receberia a identificação do Windows da pessoa | aceito: o comando inteiro aparece na confirmação, e só abre se ela aceitar |

## Checklist de mudança

1. Permissão nova no Tauri: a menor possível, com o motivo na PR.
2. Entrada nova: schema Zod com limites, e teste da entrada inválida.
3. Abrir processo ou URL (launcher): nunca por shell; validar esquema ou caminho e confirmar com o usuário o que veio de importação.
4. Servidor local: só em `127.0.0.1`, negar por padrão, comparar a chave em tempo constante, testar o acesso sem chave.
5. Dependência nova: `npm audit --omit=dev`.
6. Origem externa nova: entra em `http:default` com o endereço exato e uma decisão registrada; a CSP não muda. A da atualização fica à parte, em `plugins.updater.endpoints`. As das integrações ficam no Rust: endereço fixo, ou de host fixo conferido no Rust, por `remote::fixed`, e o que vem de uma conta, só por `remote::public`. A CSP só vale no app compilado: teste com `npm run tauri build -- --no-bundle`, não no `npm run dev`.
