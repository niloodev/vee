import {
  downloadUpdate,
  findUpdate,
  getAppRelease,
  installUpdate as startInstaller,
  openReleases,
} from "@/core/controllers/updates";
import { afterAllSaved } from "@/modules/library/services";

import type {
  AppReleaseResult,
  InstallUpdateProps,
  OpenReleasesResult,
  UpdateCheck,
} from "./updates.types";

let pendingCheck: Promise<UpdateCheck> | null = null;
let lastAttempt = 0;

export async function readAppRelease(): Promise<AppReleaseResult> {
  const result = await getAppRelease();
  return "error" in result
    ? { ok: false, error: result.error }
    : { ok: true, app: result.payload };
}

/** Asks for the latest version. Whoever asks while another check runs gets the answer of that one. */
export function lookForUpdate(): Promise<UpdateCheck> {
  pendingCheck ??= findUpdate()
    .then((result): UpdateCheck =>
      "error" in result
        ? { ok: false, error: result.error }
        : { ok: true, update: result.payload },
    )
    .finally(() => {
      pendingCheck = null;
    });
  return pendingCheck;
}

/** Downloads, waits for every change to be saved, then hands over to the installer, which closes the app. */
export async function installUpdate({
  update,
  setUpdateState,
}: InstallUpdateProps): Promise<void> {
  const attempt = ++lastAttempt;
  const isCurrent = () => attempt === lastAttempt;
  let percent: number | null = null;
  setUpdateState({ status: "downloading", update, percent });

  const downloaded = await downloadUpdate(
    update.version,
    ({ received, total }) => {
      const next = total
        ? Math.min(100, Math.floor((received / total) * 100))
        : null;
      if (!isCurrent() || next === percent) return;
      percent = next;
      setUpdateState({ status: "downloading", update, percent });
    },
  );
  if (!isCurrent()) return;
  if ("error" in downloaded) {
    setUpdateState({ status: "failed", error: downloaded.error, update });
    return;
  }

  setUpdateState({ status: "installing", update });
  const installed = await afterAllSaved(startInstaller);
  if ("error" in installed)
    setUpdateState({ status: "failed", error: installed.error, update });
}

/** Gives up on a download, or on one that failed: what still arrives is thrown away and nothing is installed. */
export function cancelUpdate({
  update,
  setUpdateState,
}: InstallUpdateProps): void {
  lastAttempt += 1;
  setUpdateState({ status: "available", update });
}

export async function openReleasesPage(): Promise<OpenReleasesResult> {
  const result = await openReleases();
  return "error" in result ? { ok: false, error: result.error } : { ok: true };
}
