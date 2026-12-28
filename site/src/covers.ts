const file = (name: string) => `${import.meta.env.BASE_URL}covers/${name}.png`;

export type CoverId =
  | "expanse"
  | "severance"
  | "darknet"
  | "dune"
  | "reactor"
  | "cosmos"
  | "celeste"
  | "hollow"
  | "chrono"
  | "stardew"
  | "hades"
  | "wilds";
export const cover = (id: CoverId) => file(id);
/** Darker, to sit under text. */
export const dimCover = (id: CoverId) => file(`${id}-dim`);
export const DUNE_COVERS = [0, 1, 2, 3].map((at) => file(`dune-${at}`));
