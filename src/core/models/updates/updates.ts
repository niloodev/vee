import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { check } from "@tauri-apps/plugin-updater";
import type { Update } from "@tauri-apps/plugin-updater";

import { CHECK_TIMEOUT, DOWNLOAD_TIMEOUT } from "./updates.constants";
import { DownloadProgress, IUpdateModels } from "./updates.types";

interface Transfer {
  update: Update;
  progress: DownloadProgress;
  tell: (progress: DownloadProgress) => void;
  done: Promise<void>;
}

let latest: Update | null = null;
let transfer: Transfer | null = null;

const release = (update?: Update | null) => update?.close().catch(() => {});

const getAppRelease: IUpdateModels["getAppRelease"] = async () => {
  const [version, canUpdate] = await Promise.all([
    getVersion(),
    invoke<boolean>("updates_supported"),
  ]);
  return { version, canUpdate };
};

/** Never lets go of the version being downloaded, which still has to be installed. */
const findUpdate: IUpdateModels["findUpdate"] = async () => {
  const update = await check({ timeout: CHECK_TIMEOUT });
  const previous = latest;
  latest = update;
  if (previous !== transfer?.update) await release(previous);
  return update && { version: update.version, notes: update.body };
};

const offered = async (version: string) => {
  if (latest?.version !== version) await findUpdate();
  if (latest?.version !== version)
    throw new Error(`Version ${version} is not offered anymore`);
  return latest;
};

const startTransfer = (update: Update, tell: Transfer["tell"]): Transfer => {
  const started: Transfer = {
    update,
    progress: { received: 0, total: null },
    tell,
    done: Promise.resolve(),
  };
  started.done = update.download(
    (event) => {
      if (event.event === "Finished") return;
      const { received, total } = started.progress;
      started.progress =
        event.event === "Started"
          ? { received, total: event.data.contentLength ?? null }
          : { received: received + event.data.chunkLength, total };
      started.tell(started.progress);
    },
    { timeout: DOWNLOAD_TIMEOUT },
  );
  return started;
};

/** The plugin cannot stop a download, so asking again for the same version goes on with the one that runs. */
const downloadUpdate: IUpdateModels["downloadUpdate"] = async (
  version,
  onProgress,
) => {
  if (transfer?.update.version === version) {
    transfer.tell = onProgress;
    onProgress(transfer.progress);
  } else {
    const update = await offered(version);
    const previous = transfer?.update;
    transfer = startTransfer(update, onProgress);
    void release(previous);
  }

  const current = transfer;
  try {
    await current.done;
  } catch (error) {
    if (transfer === current) transfer = null;
    throw error;
  }
};

/** Starts the installer and closes the app at once: nothing after it runs. When Windows refuses, the plugin has already hidden the window and let go of the update. */
const installUpdate: IUpdateModels["installUpdate"] = async () => {
  if (!transfer) throw new Error("No update was downloaded yet");
  try {
    await transfer.update.install();
  } catch (error) {
    transfer = null;
    latest = null;
    await invoke("show_window").catch(() => {});
    throw error;
  }
};

const openReleases: IUpdateModels["openReleases"] = () =>
  invoke("open_releases_page");

export {
  downloadUpdate,
  findUpdate,
  getAppRelease,
  installUpdate,
  openReleases,
};
