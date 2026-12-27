import { z } from "zod";

import { ask } from "@/core/models/remote";

import {
  stremioAccountSchema,
  stremioDetailsSchema,
  stremioTitleSchema,
} from "./stremio.schemas";
import type { IStremioModels, StremioTitle } from "./stremio.types";

const startLink: IStremioModels["startLink"] = () => ask("stremio_start");

const openLink: IStremioModels["openLink"] = () => ask("stremio_open_link");

const checkLink: IStremioModels["checkLink"] = async () =>
  stremioAccountSchema.nullable().parse(await ask("stremio_check"));

const cancelLink: IStremioModels["cancelLink"] = () => ask("stremio_cancel");

/** Skips what Vee does not keep, such as channels, instead of refusing the whole library. */
const readLibrary: IStremioModels["readLibrary"] = async () =>
  z
    .array(z.unknown())
    .parse(await ask("stremio_library"))
    .flatMap((entry): StremioTitle[] => {
      const title = stremioTitleSchema.safeParse(entry);
      return title.success ? [title.data] : [];
    });

const readDetails: IStremioModels["readDetails"] = async (kind, id) =>
  stremioDetailsSchema.parse(await ask("stremio_details", { kind, id }));

const readImage: IStremioModels["readImage"] = async (kind, id, isBanner) => {
  const bytes = await ask<ArrayBuffer>("stremio_image", { kind, id, isBanner });
  return new Blob([bytes]);
};

const openTitle: IStremioModels["openTitle"] = (kind, id) =>
  ask("stremio_open", { kind, id });

const forgetAccess: IStremioModels["forgetAccess"] = () =>
  ask("stremio_disconnect");

export {
  cancelLink,
  checkLink,
  forgetAccess,
  openLink,
  openTitle,
  readDetails,
  readImage,
  readLibrary,
  startLink,
};
