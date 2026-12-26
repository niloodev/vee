import { requestJson, yearOf } from "../covers.request";
import { cinemetaSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const CATALOG = "https://v3-cinemeta.strem.io/catalog";
const IMAGES = "https://images.metahub.space";
const MAX_RESULTS = 8;

const imagesOf = (id: string, shape: "cover" | "banner") =>
  shape === "banner"
    ? {
        thumb: `${IMAGES}/background/small/${id}/img`,
        image: `${IMAGES}/background/medium/${id}/img`,
      }
    : {
        thumb: `${IMAGES}/poster/small/${id}/img`,
        image: `${IMAGES}/poster/medium/${id}/img`,
      };

/** Films and series without a key. */
export const searchCinemeta: SearchSource = async ({ kind, shape, title }) => {
  const type = kind === "film" ? "movie" : "series";
  const search = encodeURIComponent(title);
  const { metas } = await requestJson(
    `${CATALOG}/${type}/top/search=${search}.json`,
    cinemetaSearchSchema,
  );
  return metas.slice(0, MAX_RESULTS).map(({ id, name, releaseInfo }) => ({
    id: `cinemeta-${id}`,
    title: name,
    year: yearOf(releaseInfo),
    ...imagesOf(id, shape === "banner" ? "banner" : "cover"),
  }));
};
