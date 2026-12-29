# Distribuição

App desktop, sem servidor e sem variáveis de ambiente. Só o Windows é suportado hoje: desenvolva e gere o instalador nele, não no WSL.

## Design system

O frog-ui vem do npm (`@niloodev/frog-ui`, decisão #82). Para trazer uma versão nova: `npm install @niloodev/frog-ui@latest`, leia o `CHANGELOG.md` dele em `node_modules/@niloodev/frog-ui/` e rode `npm run check`. O que o pacote ainda não tem: `docs/FROG-UI-NEXT.md`.

## Gerar o instalador

```bash
npm ci
npm run check
npm run tauri build
```

Saída em `src-tauri/target/release/bundle/nsis/` (`Vee_<versão>_x64-setup.exe`), instalada por usuário. Sem assinatura de código: o SmartScreen avisa ao instalar. Esse build local não precisa da chave da atualização.

## Atualização automática

O app lê `releases/latest/download/latest.json` (decisões #90 e #91). Vale da 1.4.0 em diante: quem tem uma anterior instala por cima uma última vez.

### Preparar a chave (uma vez, pelo dono)

1. Gere o par, com senha: `npx tauri signer generate -w "C:/Users/<você>/.tauri/vee-updater.key"`. O caminho inteiro vale em qualquer terminal; `$env:USERPROFILE` só existe no PowerShell.
2. Guarde o arquivo da chave e a senha no gerenciador de senhas, com cópia fora do PC. O que acontece se ela se perder ou vazar: `docs/SECURITY.md`, Pontos abertos.
3. **Antes da primeira tag**, crie no GitHub o ambiente `release` (Settings > Environments): só para tags `v*` e com você em "Required reviewers", sem marcar "Prevent self-review". Se o workflow rodar antes, o GitHub cria o ambiente sem proteção nenhuma.
4. No ambiente, e nunca nos segredos do repositório, cadastre `TAURI_SIGNING_PRIVATE_KEY` (o conteúdo do arquivo) e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Copie com `clip.exe < <arquivo>`: do terminal, o `%` que o zsh mostra no fim vem junto e a assinatura falha. Corrigido o segredo, `gh run rerun <id> --failed` refaz só o job que assina, sem mexer na tag.
5. Crie uma regra para tags `v*` (Settings > Rules) que só deixe você criar, mover e apagar.
6. Ponha o conteúdo de `vee-updater.key.pub` em `plugins.updater.pubkey` do `tauri.conf.json`, sem quebra de linha no fim (nem o `%` que o zsh mostra ali; o app recusaria toda atualização, e o `manifest.mjs` barra). Enquanto estiver vazio, o app não procura atualização e o `release.yml` falha.

### Testar sem tocar no Vee real

Para testar um instalador qualquer, basta gerar por `--config` com outro `productName` e outro `identifier`. Para a atualização:

1. Gere dois assim, versões 0.0.1 e 0.0.2, com uma chave de teste, `endpoints` em `http://127.0.0.1:<porta>/latest.json` e `dangerousInsecureTransportProtocol: true`.
2. Assine o segundo: `npx tauri signer sign --private-key-path <chave de teste> --app-version 0.0.2 <instalador>`.
3. Escreva o `latest.json` à mão (o `manifest.mjs` só serve para a release): `version`, `notes` e `platforms["windows-x86_64"]` com `url` e `signature` (o conteúdo do `.sig`).
4. Sirva a pasta e instale o primeiro.

## Versão

O mesmo número em `package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml`. Depois rode `npm install` e `cargo check` para atualizar `package-lock.json` e `Cargo.lock`: o CI usa `--locked` e falha se ficarem para trás. Junto, mova o `[Unreleased]` do `CHANGELOG.md` para `## [<versão>] - <data>`: vira o texto da release.

## Publicar

1. Suba a versão (acima) na `main`, ou na branch da última etapa, e espere o CI da `main`.
2. `git tag v<versão>` e `git push origin v<versão>`. O workflow `release.yml` confere se a tag bate com todas as versões, roda as checagens e gera o instalador; outro job espera a sua aprovação, assina, confere a assinatura e cria uma release em **rascunho** com o instalador, o SHA-256 e o `latest.json`. Versão com `-` (ex.: `1.0.0-rc.1`) sai como pre-release.
3. Baixe o instalador do rascunho, instale por cima da versão anterior e confira os dados.
4. Publicar o rascunho é decisão do dono, e **oferece a versão a todos os Vee instalados**. Pre-release não é oferecida. Ao publicar um rascunho antigo, desmarque "Set as the latest release": sem `latest.json` ou com versão menor, ninguém recebe a atual.

## Site

A landing page fica em `site/`, um pacote separado do app (decisão #109). Precisa do Node 22.12 ou mais novo, então o padrão da Vercel serve.

```bash
cd site
npm ci
npm run dev        # http://localhost:5173
npm run typecheck
npm run build      # saída em site/dist, com a página já desenhada no HTML
npm run check:seo  # confere o HTML do último build, nas duas línguas
npm run covers     # redesenha site/public/covers a partir de site/drawings
```

- **Vercel:** Root Directory `site`; o resto vem de `site/vercel.json`. Cada push na `main` publica em https://vee.niloo.dev. Trocou o domínio: mude `SITE` em `site/src/head.ts`, de onde saem o `canonical`, o sitemap e os dados estruturados, e em `site/scripts/check-seo.mjs`.
- **SEO:** títulos, dados estruturados e `llms.txt` ficam em `site/src/head.ts`; `robots.txt`, `sitemap.xml` e `404.html` saem de `site/scripts/prerender.mjs`. O autor usa o mesmo `@id` do portfolio e do frog-ui (`https://www.niloo.dev/#person`), para os buscadores lerem os três como da mesma pessoa. Sem nota de usuários nos dados enquanto não existir nenhuma.
- **Idiomas:** inglês em `/` e português em `/pt/`, como no portfolio: a mesma página desenhada duas vezes. O nome é `vee`, em minúsculas, até no começo da frase; só o logo é `VEE`. Texto novo é sempre `say("English", "Português")` (`site/src/language.ts`). O `hreflang` liga as duas, e quem não lê nenhuma recebe a inglesa. O `check:seo` acusa um texto na língua errada, menos o que só aparece depois de um clique.
- **A cada release publicada:** troque `VERSION`, `HASH` (o SHA-256 da release), `SIZE` e `UPDATED` em `site/src/site.ts`. `UPDATED` também muda quando o texto do site muda. Só depois de publicar: antes disso, o botão de baixar daria erro.
- `site/public/og.png` e `og-pt.png` são as imagens de compartilhamento, uma foto da cena da TV com o título.

## Dados do usuário

| O quê | Onde (Windows) |
|---|---|
| Banco | `%APPDATA%\com.vee.app\vee.db` |
| Backups | `%APPDATA%\com.vee.app\backups\`, os 3 últimos. Restaurar acrescenta um sem apagar os outros: a limpeza vem no próximo automático |
| Pasta de backup escolhida | O caminho, em `%APPDATA%\com.vee.app\backup-folder.json`; as cópias, na subpasta `Vee backups` dela (`Vee backups (dev)` no app de dev), a última de cada dia, dos 10 últimos dias com cópia de cada computador |
| Restauração em curso | `%APPDATA%\com.vee.app\restore\`, apagada ao restaurar ou na próxima abertura |
| Atalhos dos jogos | Na área de trabalho e em `Vee games` no menu Iniciar (`Vee games (dev)` no app de dev); os ícones, em `%APPDATA%\com.vee.app\shortcuts\` |
| Cache do WebView | `%LOCALAPPDATA%\com.vee.app\` |
| Acesso às contas conectadas | Gerenciador de Credenciais do Windows, `com.vee.app/stremio` e `com.vee.app/steam` (no app de dev, `com.vee.app.dev/...`) |
| Sessão da Steam, se a pessoa entrou na conta | `%LOCALAPPDATA%\com.vee.app\steam-login\` |

- **`npm run dev` usa outro banco**, em `%APPDATA%\com.vee.app.dev\` (`src-tauri/tauri.dev.conf.json`). Para testar com dados reais, feche os dois apps e copie o `vee.db` para lá; nunca o contrário.
- `npm run tauri build` gera o app que abre o banco **real**. Para testar o binário sem tocar nele, acrescente `-- --config src-tauri/tauri.dev.conf.json`.
- Antes de aplicar um schema novo, de importar ou de limpar, o app copia o banco (`src-tauri/src/backup.rs`). Para restaurar, use Configurações > Dados ou, se a conta não carrega, o botão da tela de erro. Se nem a janela abre: feche o app, apague `vee.db`, `vee.db-wal` e `vee.db-shm`, e copie o backup como `vee.db` (se ele tiver um `-wal` ou um `-journal`, copie junto com o nome correspondente).
- Apagar a pasta de dados ou desinstalar não apaga o acesso salvo: antes, use Desconectar em Configurações > Integrações, ou apague a credencial no Windows e, na Steam, também a pasta `steam-login`.
- Desinstalar apaga os atalhos dos jogos (`src-tauri/windows/hooks.nsh` chama `vee.exe --remove-shortcuts`); atualizar, não, nem pelo app nem por um instalador mais novo que desinstala antes. O que está fixado na barra de tarefas é do Windows, e a pessoa tira à mão.
- Fechar a janela pode deixar o Vee aberto perto do relógio: antes de trocar arquivos, use Sair no ícone.
- As migrations rodam ao abrir o banco e só andam para a frente. O plugin confere o conteúdo de cada uma: editar uma migration já aplicada impede o banco de abrir.
- Trocar o `identifier` do `tauri.conf.json` muda a pasta e "some" com os dados.
