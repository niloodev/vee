import { invoke } from "@tauri-apps/api/core";
import { z } from "zod";

import {
  installedGameSchema,
  programImagesSchema,
  programSchema,
} from "./installed.schemas";
import { IInstalledModels } from "./installed.types";

/** A program Vee could not store is left out, instead of hiding all the others. */
const listInstalledGames: IInstalledModels["listInstalledGames"] = async () =>
  z
    .array(z.unknown())
    .parse(await invoke("list_installed_games"))
    .flatMap((raw) => {
      const game = installedGameSchema.safeParse(raw);
      return game.success ? [game.data] : [];
    });

const pickProgram: IInstalledModels["pickProgram"] = async () =>
  programSchema.nullable().parse(await invoke("pick_program"));

const readProgramImages: IInstalledModels["readProgramImages"] = async (
  program,
) =>
  programImagesSchema.parse(await invoke("read_program_images", { program }));

export { listInstalledGames, pickProgram, readProgramImages };
