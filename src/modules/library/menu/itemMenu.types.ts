import type { IItem } from "@/core/models/items";

export interface ItemMenuActions {
  /** Left out where the item is already open. */
  open?: () => void;
  /** Left out where there is nothing to go back to. */
  back?: { label: string; onSelect: () => void };
  launch: () => void;
  openShortcuts: () => void;
  /** The same title in another service, when it came from one. */
  outside?: { label: string; onSelect: () => void };
  edit: () => void;
  rate: (rating: number) => void;
  stepEpisodes: (episodes: number) => void;
  finish: () => void;
  changeStatus: (status: IItem["status"]) => void;
  archive: () => void;
  restore: () => void;
  askToDelete: () => void;
}

export type MediaMenuActions = Pick<
  ItemMenuActions,
  "stepEpisodes" | "finish" | "changeStatus"
>;
