import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";

const frogUiDir =
  process.env.FROG_UI_DIR ?? "~/projects-wsl/froggie-projects/frog-ui";
const distro = process.env.FROG_UI_DISTRO ?? "Ubuntu";
const vendor = resolve(import.meta.dirname, "..", "vendor");

const PACK_SCRIPT = [
  "set -e",
  "source ~/.nvm/nvm.sh",
  'cd -- "${1/#\\~/$HOME}"',
  "nvm use >/dev/null",
  "npm run build",
  'npm pack --silent --pack-destination "$2"',
].join("\n");

const isTarball = (file) => file.endsWith(".tgz");

if (process.platform !== "win32") {
  console.error(
    "sync:frog packs frog-ui from WSL and only runs on Windows. See docs/DEPLOY.md.",
  );
  process.exit(1);
}

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  console.error("Run it with npm run sync:frog.");
  process.exit(1);
}

mkdirSync(vendor, { recursive: true });
const packed = mkdtempSync(join(vendor, "packing-"));

try {
  const packedInWsl = execFileSync(
    "wsl.exe",
    ["-d", distro, "wslpath", "-a", packed.replaceAll("\\", "/")],
    { encoding: "utf8" },
  ).trim();

  execFileSync(
    "wsl.exe",
    ["-d", distro, "--", "bash", "-s", "--", frogUiDir, packedInWsl],
    { input: PACK_SCRIPT, stdio: ["pipe", "inherit", "inherit"] },
  );

  const fresh = readdirSync(packed).find(isTarball);
  if (!fresh) {
    console.error("frog-ui was built, but no package was written.");
    process.exit(1);
  }
  for (const old of readdirSync(vendor).filter(isTarball)) {
    rmSync(join(vendor, old));
  }
  renameSync(join(packed, fresh), join(vendor, fresh));
} finally {
  rmSync(packed, { recursive: true, force: true });
}

const tarball = readdirSync(vendor).find(isTarball);

execFileSync(
  process.execPath,
  [npmCli, "install", "--no-audit", "--no-fund", `./vendor/${tarball}`],
  { stdio: "inherit" },
);
