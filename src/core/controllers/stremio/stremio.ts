import * as models from "@/core/models/stremio";
import { StremioError } from "@/core/models/stremio";

import { stremioErrors } from "./stremio.errors";
import type { IStremioController, StremioErrorMessage } from "./stremio.types";

/** An answer that does not make sense counts as Stremio not answering: the next sync tries again. */
const answer = async <T>(
  name: string,
  ask: () => Promise<T>,
  fallback: StremioErrorMessage = stremioErrors.offline,
) => {
  try {
    return { message: `${name} done`, payload: await ask() };
  } catch (error) {
    if (error instanceof StremioError)
      return { error: stremioErrors[error.reason] };
    console.error(`${name} failed:`, error);
    return { error: fallback };
  }
};

const nothing = async (work: Promise<void>) => {
  await work;
  return null;
};

export const startLink: IStremioController["startLink"] = () =>
  answer("startLink", () => nothing(models.startLink()));

export const openLink: IStremioController["openLink"] = () =>
  answer("openLink", () => nothing(models.openLink()));

export const checkLink: IStremioController["checkLink"] = () =>
  answer("checkLink", models.checkLink);

export const cancelLink: IStremioController["cancelLink"] = () =>
  answer("cancelLink", () => nothing(models.cancelLink()));

export const getLibrary: IStremioController["getLibrary"] = () =>
  answer("getLibrary", models.readLibrary);

export const getDetails: IStremioController["getDetails"] = (kind, id) =>
  answer("getDetails", () => models.readDetails(kind, id));

export const getImage: IStremioController["getImage"] = (kind, id, isBanner) =>
  answer("getImage", () => models.readImage(kind, id, isBanner));

export const openTitle: IStremioController["openTitle"] = async (kind, id) => {
  const result = await answer("openTitle", () =>
    nothing(models.openTitle(kind, id)),
  );
  return "error" in result ? { error: stremioErrors.notOpened } : result;
};

export const forgetAccess: IStremioController["forgetAccess"] = () =>
  answer("forgetAccess", models.forgetAccess);
