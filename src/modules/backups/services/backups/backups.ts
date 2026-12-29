import {
  backupErrors,
  checkBackup as askForContents,
  copyToBackupFolder,
  forgetBackupFolder,
  getBackupFolder,
  listBackups,
  pickBackup,
  pickBackupFolder,
  restoreBackup as replaceLibrary,
} from "@/core/controllers/backup";
import type { BackupChoice } from "@/core/models/backup";
import { afterAllSaved } from "@/modules/library/services";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

import { BROUGHT, REPLACED, RESTORED_FLAG } from "./backups.constants";
import type {
  BackupChecked,
  BackupPicked,
  BackupResult,
  BackupsFound,
} from "./backups.types";

/** What was wrong with the folder is not anymore once it is seen again. The other errors are about something else. */
export async function loadBackupFolder(store: AppStoreApi): Promise<void> {
  const result = await getBackupFolder();
  const { backups, setBackups } = store.getState();
  if ("error" in result) {
    setBackups({ error: result.error });
    return;
  }
  const isSolved =
    backups.error === backupErrors.folderNotRead ||
    (backups.error === backupErrors.folderMissing && result.payload?.isThere);
  setBackups({
    folder: result.payload,
    error: isSolved ? null : backups.error,
  });
}

/** Asks for a folder. The first copy is up to the provider, which sees the new one. */
export async function chooseBackupFolder(store: AppStoreApi): Promise<void> {
  const { setBackups } = store.getState();
  const result = await pickBackupFolder();
  if ("error" in result) setBackups({ error: result.error });
  else if (result.payload) setBackups({ folder: result.payload, error: null });
}

/** The copies already made stay in the folder. */
export async function stopBackups(store: AppStoreApi): Promise<void> {
  const result = await forgetBackupFolder();
  store
    .getState()
    .setBackups(
      "error" in result
        ? { error: result.error }
        : { folder: null, error: null },
    );
}

let pendingCopy: Promise<BackupResult> | null = null;

const copy = async (store: AppStoreApi): Promise<BackupResult> => {
  const { setBackups } = store.getState();
  setBackups({ isCopying: true, error: null });
  // Never in the middle of an import. The copy itself holds no write: the folder can be slow.
  await afterAllSaved(async () => {});
  const result = await copyToBackupFolder();
  // The person may have turned it off, or changed the folder, meanwhile.
  await loadBackupFolder(store);
  if ("error" in result) {
    setBackups({ isCopying: false, error: result.error });
    return { ok: false, error: result.error };
  }
  setBackups({ isCopying: false });
  return { ok: true };
};

/** Copies the library to the folder. Who asks while another copy runs gets the answer of that one. */
export function copyLibrary(store: AppStoreApi): Promise<BackupResult> {
  pendingCopy ??= copy(store).finally(() => {
    pendingCopy = null;
  });
  return pendingCopy;
}

/** The backups of this computer and of the folder, from the newest. Looks at the folder again too: it may have gone, or come back. */
export async function findBackups(store: AppStoreApi): Promise<BackupsFound> {
  const [result] = await Promise.all([listBackups(), loadBackupFolder(store)]);
  if ("error" in result) return { ok: false, error: result.error };
  return {
    ok: true,
    files: result.payload.toSorted((one, other) =>
      (other.takenAt ?? "").localeCompare(one.takenAt ?? ""),
    ),
  };
}

export async function chooseBackupFile(): Promise<BackupPicked> {
  const result = await pickBackup();
  return "error" in result
    ? { ok: false, error: result.error }
    : { ok: true, file: result.payload };
}

export async function checkBackup(
  choice: BackupChoice,
): Promise<BackupChecked> {
  const result = await askForContents(choice);
  return "error" in result
    ? { ok: false, error: result.error }
    : { ok: true, contents: result.payload };
}

/** Puts the backup in the place of the library and loads the window again. When it works, it never ends: nothing may write what the old library had over the new one. */
export function restoreBackup(
  store: AppStoreApi,
  choice: BackupChoice,
): Promise<BackupResult> {
  return afterAllSaved(async () => {
    const result = await replaceLibrary(choice);
    if ("error" in result) return { ok: false, error: result.error };

    const hadLibrary = store.getState().account.data !== null;
    sessionStorage.setItem(RESTORED_FLAG, hadLibrary ? REPLACED : BROUGHT);
    window.location.reload();
    return new Promise<never>(() => {});
  });
}

/** What a restore did before it loaded the window again, or null without one. Only the first who asks gets to know. */
export const takeRestored = (): { hadLibrary: boolean } | null => {
  const flag = sessionStorage.getItem(RESTORED_FLAG);
  sessionStorage.removeItem(RESTORED_FLAG);
  return flag === null ? null : { hadLibrary: flag === REPLACED };
};
