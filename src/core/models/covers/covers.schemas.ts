import { z } from "zod";

const optionalText = z.string().nullish();

const tmdbTitle = z.object({
  id: z.number(),
  title: optionalText,
  name: optionalText,
  release_date: optionalText,
  first_air_date: optionalText,
  poster_path: z
    .string()
    .regex(/^\/[\w.-]+$/)
    .nullish()
    .catch(null),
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
