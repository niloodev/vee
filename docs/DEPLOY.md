# Distribuição

App desktop, sem servidor e sem variáveis de ambiente. Só o Windows é suportado hoje: desenvolva e gere o instalador nele, não no WSL.

## Gerar o instalador

```bash
npm ci
npm run check
npm run tauri build
```

Saída em `src-tauri/target/release/bundle/` (`.msi` e `-setup.exe`). Sem assinatura de código: o SmartScreen avisa ao instalar. Não há release publicada nem atualização automática.

## Versão

O mesmo número em `package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml`. Depois rode `npm install` e `cargo check` para atualizar `package-lock.json` e `Cargo.lock`: o CI usa `--locked` e falha se ficarem para trás. Junto, mova o `[Unreleased]` do `CHANGELOG.md` para a versão.

## Dados do usuário

| O quê | Onde (Windows) |
|---|---|
| Banco | `%APPDATA%\com.vee.app\vee.db` |
| Logs e cache do WebView | `%LOCALAPPDATA%\com.vee.app\` |

- **`npm run dev` usa o mesmo banco do app instalado.** Antes de testar algo que apaga ou migra dados, feche o app e copie o `vee.db`.
- As migrations rodam ao abrir o banco e só andam para a frente. O plugin confere o conteúdo de cada uma: editar uma migration já aplicada impede o banco de abrir.
- Trocar o `identifier` do `tauri.conf.json` muda a pasta e "some" com os dados.
