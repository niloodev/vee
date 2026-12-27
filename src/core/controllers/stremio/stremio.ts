import { createAnswer, nothing } from "@/core/controllers/remote";
import * as models from "@/core/models/stremio";

import { stremioErrors } from "./stremio.errors";
import type { IStremioController } from "./stremio.types";

const answer = createAnswer(stremioErrors);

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
