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

## Dados do usuário

| O quê | Onde (Windows) |
|---|---|
| Banco | `%APPDATA%\com.vee.app\vee.db` |
| Backups | `%APPDATA%\com.vee.app\backups\`, os 3 últimos |
| Cache do WebView | `%LOCALAPPDATA%\com.vee.app\` |
| Acesso às contas conectadas | Gerenciador de Credenciais do Windows, `com.vee.app/stremio` e `com.vee.app/steam` (no app de dev, `com.vee.app.dev/...`) |
| Sessão da Steam, se a pessoa entrou na conta | `%LOCALAPPDATA%\com.vee.app\steam-login\` |

- **`npm run dev` usa outro banco**, em `%APPDATA%\com.vee.app.dev\` (`src-tauri/tauri.dev.conf.json`). Para testar com dados reais, feche os dois apps e copie o `vee.db` para lá; nunca o contrário.
- `npm run tauri build` gera o app que abre o banco **real**. Para testar o binário sem tocar nele, acrescente `-- --config src-tauri/tauri.dev.conf.json`.
- Antes de aplicar um schema novo, de importar ou de limpar, o app copia o banco (`src-tauri/src/backup.rs`). Para restaurar: feche o app, apague `vee.db`, `vee.db-wal` e `vee.db-shm`, e copie o backup como `vee.db` (se ele tiver um `-wal`, copie junto como `vee.db-wal`).
- Apagar a pasta de dados ou desinstalar não apaga o acesso salvo: antes, use Desconectar em Configurações > Integrações, ou apague a credencial no Windows e, na Steam, também a pasta `steam-login`.
- As migrations rodam ao abrir o banco e só andam para a frente. O plugin confere o conteúdo de cada uma: editar uma migration já aplicada impede o banco de abrir.
- Trocar o `identifier` do `tauri.conf.json` muda a pasta e "some" com os dados.
