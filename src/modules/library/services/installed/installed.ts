import {
  listInstalledGames,
  pickProgram,
  readProgramImages,
} from "@/core/controllers/installed";
import { COVER_LIMITS, ICON_LIMITS, readDataUrl } from "@/shared/utils";
import type { ImageLimits } from "@/shared/utils";

import type { ProgramImagesResult } from "./installed.types";

const reduce = async (image: string | null, limits: ImageLimits) => {
  if (!image) return "";
  try {
    return await readDataUrl(image, limits);
  } catch {
    return "";
  }
};

/** Icon and cover this computer already has for a program, ready to store. Empty when there is none. */
export async function findProgramImages(
  program: string,
): Promise<ProgramImagesResult> {
  const result = await readProgramImages(program);
  if ("error" in result) return { ok: false, error: result.error };

  const [icon, cover] = await Promise.all([
    reduce(result.payload.icon, ICON_LIMITS),
    reduce(result.payload.cover, COVER_LIMITS),
  ]);
  return { ok: true, icon, cover };
}

export const findInstalledGames = () => listInstalledGames();

export const browseProgram = () => pickProgram();
