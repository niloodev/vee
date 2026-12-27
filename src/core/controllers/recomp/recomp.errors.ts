import { message } from "@/shared/i18n";

const notRead = message(
  "Could not read RecompLauncher. Open it once and try again",
  "Não foi possível ler o RecompLauncher. Abra o programa uma vez e tente de novo",
);

export const recompErrors = {
  /** There is no login to lose here: only the site of the images could refuse Vee. */
  expired: notRead,
  offline: notRead,
  missing: message(
    "RecompLauncher does not have what Vee asked for",
    "O RecompLauncher não tem o que o Vee pediu",
  ),
  notHere: message(
    "RecompLauncher is not on this computer. Install it, open it once and try again",
    "O RecompLauncher não está neste computador. Instale, abra uma vez e tente de novo",
  ),
  notOpened: message(
    "Could not open RecompLauncher",
    "Não foi possível abrir o RecompLauncher",
  ),
};
