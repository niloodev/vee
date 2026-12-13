# Distribuição

App desktop, sem servidor e sem variáveis de ambiente. Só o Windows é suportado hoje: desenvolva e gere o instalador nele, não no WSL.

## Design system local

Até o frog-ui sair no npm, ele vem de `vendor/niloodev-frog-ui-0.0.0.tgz`, fora do git (decisão #64). Num clone novo, ou quando o frog-ui mudar, o dono roda (agentes não, decisão #69: o build escreve no repositório do frog-ui):

```bash
npm run sync:frog
```

O script faz o build do frog-ui no WSL (`FROG_UI_DIR`, padrão `~/projects-wsl/froggie-projects/frog-ui`, na distro `FROG_UI_DISTRO`, padrão `Ubuntu`, com o Node do `.nvmrc` dele pelo nvm), empacota em `vendor/` e instala; se o build falhar, o pacote anterior fica. O `package-lock.json` muda junto: o hash do pacote é outro a cada build. Sem o `.tgz`, `npm ci` falha: o job web do CI e o `release.yml` ficam vermelhos até a publicação, então não crie tag de versão antes disso. Quando sair no npm: troque a dependência pela versão publicada, apague `sync:frog` e `vendor/` e volte o CI ao verde.

## Gerar o instalador

```bash
npm run sync:frog
npm ci
npm run check
npm run tauri build
```

Saída em `src-tauri/target/release/bundle/nsis/` (`Vee_<versão>_x64-setup.exe`), instalada por usuário. Sem assinatura de código: o SmartScreen avisa ao instalar. Sem atualização automática.

## Versão

O mesmo número em `package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml`. Depois rode `npm install` e `cargo check` para atualizar `package-lock.json` e `Cargo.lock`: o CI usa `--locked` e falha se ficarem para trás. Junto, mova o `[Unreleased]` do `CHANGELOG.md` para `## [<versão>] - <data>`: vira o texto da release.

## Publicar

1. Suba a versão (acima) na `main`, ou na branch da última etapa, e espere o CI da `main`.
2. `git tag v<versão>` e `git push origin v<versão>`. O workflow `release.yml` confere se a tag bate com todas as versões, roda as checagens, gera o instalador e cria uma release em **rascunho** com o SHA-256. Versão com `-` (ex.: `1.0.0-rc.1`) sai como pre-release.
3. Baixe o instalador do rascunho, instale por cima da versão anterior e confira os dados.
4. Publicar o rascunho é decisão do dono.

Para testar um instalador sem tocar no app nem na biblioteca reais, gere com outro `productName` e outro `identifier` por `--config`.

## Dados do usuário

| O quê | Onde (Windows) |
|---|---|
| Banco | `%APPDATA%\com.vee.app\vee.db` |
| Backups | `%APPDATA%\com.vee.app\backups\`, os 3 últimos |
| Cache do WebView | `%LOCALAPPDATA%\com.vee.app\` |

- **`npm run dev` usa outro banco**, em `%APPDATA%\com.vee.app.dev\` (`src-tauri/tauri.dev.conf.json`). Para testar com dados reais, feche os dois apps e copie o `vee.db` para lá; nunca o contrário.
- `npm run tauri build` gera o app que abre o banco **real**. Para testar o binário sem tocar nele, acrescente `-- --config src-tauri/tauri.dev.conf.json`.
- Antes de aplicar um schema novo, de importar ou de limpar, o app copia o banco (`src-tauri/src/backup.rs`). Para restaurar: feche o app, apague `vee.db`, `vee.db-wal` e `vee.db-shm`, e copie o backup como `vee.db` (se ele tiver um `-wal`, copie junto como `vee.db-wal`).
- As migrations rodam ao abrir o banco e só andam para a frente. O plugin confere o conteúdo de cada uma: editar uma migration já aplicada impede o banco de abrir.
- Trocar o `identifier` do `tauri.conf.json` muda a pasta e "some" com os dados.
