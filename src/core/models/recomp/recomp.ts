import { ask } from "@/core/models/remote";

import { recompDetailsSchema, recompLibrarySchema } from "./recomp.schemas";
import type { IRecompModels } from "./recomp.types";

/** Refuses the whole library when a game does not make sense: one that went missing would look uninstalled. */
const readLibrary: IRecompModels["readLibrary"] = async () =>
  recompLibrarySchema.nullable().parse(await ask("recomp_library"));

const readStamp: IRecompModels["readStamp"] = () => ask("recomp_stamp");

const readDetails: IRecompModels["readDetails"] = async (id) =>
  recompDetailsSchema.parse(await ask("recomp_details", { id }));

const readImage: IRecompModels["readImage"] = async (id, shape) =>
  new Blob([await ask<ArrayBuffer>("recomp_image", { id, shape })]);

const openGame: IRecompModels["openGame"] = (id) => ask("recomp_open", { id });

export { openGame, readDetails, readImage, readLibrary, readStamp };
