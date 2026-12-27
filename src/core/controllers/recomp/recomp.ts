import { createAnswer, nothing } from "@/core/controllers/remote";
import * as models from "@/core/models/recomp";

import { recompErrors } from "./recomp.errors";
import type { IRecompController } from "./recomp.types";

const answer = createAnswer(recompErrors);

export const getLibrary: IRecompController["getLibrary"] = () =>
  answer("getLibrary", models.readLibrary);

export const getStamp: IRecompController["getStamp"] = () =>
  answer("getStamp", models.readStamp);

export const getDetails: IRecompController["getDetails"] = (id) =>
  answer("getDetails", () => models.readDetails(id));

export const getImage: IRecompController["getImage"] = (id, shape) =>
  answer("getImage", () => models.readImage(id, shape));

export const openGame: IRecompController["openGame"] = async (id) => {
  const result = await answer("openGame", () => nothing(models.openGame(id)));
  return "error" in result ? { error: recompErrors.notOpened } : result;
};
