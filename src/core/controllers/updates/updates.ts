import {
  availableUpdateSchema,
  downloadUpdate as downloadUpdateModel,
  findUpdate as findUpdateModel,
  getAppRelease as getAppReleaseModel,
  installUpdate as installUpdateModel,
  openReleases as openReleasesModel,
} from "@/core/models/updates";

import { updateErrors } from "./updates.errors";
import { IUpdatesController } from "./updates.types";

const SIGNATURE_FAILURE = /sign(ed|ature)|minisign|public key|encoding/i;
const ADDRESS = /https?:\/\/\S+/g;

/** The address of a file on GitHub has words like "Signature", which say nothing about the installer. */
const isUntrusted = (error: unknown) =>
  SIGNATURE_FAILURE.test(String(error).replace(ADDRESS, ""));

export const getAppRelease: IUpdatesController["getAppRelease"] = async () => {
  try {
    return { message: "Version read", payload: await getAppReleaseModel() };
  } catch (error) {
    console.error("getAppRelease failed:", error);
    return { error: updateErrors.releaseNotRead };
  }
};

export const findUpdate: IUpdatesController["findUpdate"] = async () => {
  try {
    const update = await findUpdateModel();
    return {
      message: update ? "Update found" : "Up to date",
      payload: update && availableUpdateSchema.parse(update),
    };
  } catch (error) {
    console.error("findUpdate failed:", error);
    return { error: updateErrors.notChecked };
  }
};

export const downloadUpdate: IUpdatesController["downloadUpdate"] = async (
  version,
  onProgress,
) => {
  try {
    await downloadUpdateModel(version, onProgress);
    return { message: "Update downloaded", payload: null };
  } catch (error) {
    console.error("downloadUpdate failed:", error);
    return {
      error: isUntrusted(error)
        ? updateErrors.notTrusted
        : updateErrors.notDownloaded,
    };
  }
};

export const installUpdate: IUpdatesController["installUpdate"] = async () => {
  try {
    await installUpdateModel();
    return { message: "Update installing", payload: null };
  } catch (error) {
    console.error("installUpdate failed:", error);
    return { error: updateErrors.notInstalled };
  }
};

export const openReleases: IUpdatesController["openReleases"] = async () => {
  try {
    await openReleasesModel();
    return { message: "Releases opened", payload: null };
  } catch (error) {
    console.error("openReleases failed:", error);
    return { error: updateErrors.pageNotOpened };
  }
};
