import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { CDP_PORT } from "./critic.constants.mjs";

const WRY_DEFAULT_ARGS =
  "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection";

const root = resolve(import.meta.dirname, "..", "..");
const tauriConfig = JSON.parse(
  readFileSync(join(root, "src-tauri", "tauri.conf.json"), "utf8"),
);

const criticConfig = {
  app: {
    windows: tauriConfig.app.windows.map((window) => ({
      ...window,
      additionalBrowserArgs: `${WRY_DEFAULT_ARGS} --remote-debugging-port=${CDP_PORT} --remote-debugging-address=127.0.0.1`,
    })),
  },
};
const criticConfigDir = mkdtempSync(join(tmpdir(), "vee-critic-"));
const criticConfigFile = join(criticConfigDir, "tauri.critic.conf.json");
writeFileSync(criticConfigFile, JSON.stringify(criticConfig));

const tauriCli = join(root, "node_modules", "@tauri-apps", "cli", "tauri.js");
const child = spawn(
  process.execPath,
  [
    tauriCli,
    "dev",
    "--config",
    join("src-tauri", "tauri.dev.conf.json"),
    "--config",
    criticConfigFile,
  ],
  { cwd: root, stdio: "inherit" },
);

child.on("exit", (code) => {
  rmSync(criticConfigDir, { recursive: true, force: true });
  process.exit(code ?? 0);
});
