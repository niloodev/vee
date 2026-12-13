import type { IGameItem } from "@/core/models/items";

const FILLED_FIELDS = ["title", "icon", "cover", "launcherArgs"] as const;

export type FilledFields = Partial<
  Pick<IGameItem, (typeof FILLED_FIELDS)[number]>
>;

/** Takes what was found about a program, without touching what the person chose. A field is free when it is empty or still has what Vee put there. */
export const fillGame = (
  game: IGameItem,
  found: FilledFields,
  filled: FilledFields,
): FilledFields =>
  Object.fromEntries(
    FILLED_FIELDS.flatMap((field) => {
      const value = found[field];
      const isFree = game[field] === "" || game[field] === filled[field];
      return value !== undefined && isFree ? [[field, value]] : [];
    }),
  );
