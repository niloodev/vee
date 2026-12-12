#!/usr/bin/env bash
set -u

to_unix() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -u "$1"; else printf '%s' "$1"; fi
}

ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$(to_unix "$ROOT")" 2>/dev/null || exit 0

NODE_VERSION="$(tr -d '[:space:]' 2>/dev/null <.nvmrc)"
NODE_BIN="$(to_unix "${NVM_DIR:-$HOME/.nvm}")/versions/node/v$NODE_VERSION/bin"
CARGO_BIN="$(to_unix "${USERPROFILE:-$HOME}")/.cargo/bin"
PATH="$NODE_BIN:$PATH:$CARGO_BIN"
command -v node >/dev/null 2>&1 || exit 0

FILE="$(node -e '
  let input = "";
  process.stdin.on("data", (chunk) => (input += chunk));
  process.stdin.on("end", () => {
    try {
      process.stdout.write(JSON.parse(input).tool_input.file_path ?? "");
    } catch {}
  });
' 2>/dev/null)"
[ -n "$FILE" ] && [ -f "$FILE" ] || exit 0

case "$FILE" in
  *.rs)
    rustfmt --edition 2021 "$FILE" >/dev/null 2>&1
    ;;
  *.ts | *.tsx | *.mts | *.js | *.mjs | *.json | *.css | *.yml | *.yaml)
    node node_modules/prettier/bin/prettier.cjs --write "$FILE" >/dev/null 2>&1
    ;;
esac

exit 0
