import { z } from "zod";

const optionalText = z.string().nullish();

const tmdbPath = z
  .string()
  .regex(/^\/[\w.-]+$/)
  .nullish()
  .catch(null);

const tmdbTitle = z.object({
  id: z.number(),
  title: optionalText,
  name: optionalText,
  release_date: optionalText,
  first_air_date: optionalText,
  poster_path: tmdbPath,
  backdrop_path: tmdbPath,
});

export const tmdbSearchSchema = z.object({ results: z.array(tmdbTitle) });

export const gameSearchSchema = z.object({
  data: z.array(
    z.object({
      id: z.number().int(),
      name: z.string(),
      release_date: z.number().nullish(),
    }),
  ),
});

const gridUrl = z.string().startsWith("https://cdn2.steamgriddb.com/");

export const gridSearchSchema = z.object({
  data: z.array(z.object({ id: z.number(), url: gridUrl, thumb: gridUrl })),
});

export const steamSearchSchema = z.object({
  items: z.array(
    z.object({
      type: z.string(),
      id: z.number().int().positive(),
      name: z.string(),
    }),
  ),
});

const tvmazeUrl = z.string().startsWith("https://static.tvmaze.com/");

export const tvmazeSearchSchema = z.array(
  z.object({
    show: z.object({
      id: z.number(),
      name: z.string(),
      premiered: optionalText,
      image: z
        .object({ medium: tvmazeUrl, original: tvmazeUrl })
        .nullish()
        .catch(null),
    }),
  }),
);

export const cinemetaSearchSchema = z.object({
  metas: z.array(
    z.object({
      id: z.string().regex(/^tt\d+$/),
      name: z.string(),
      releaseInfo: z
        .union([z.string(), z.number().transform(String)])
        .nullish()
        .catch(null),
    }),
  ),
});
