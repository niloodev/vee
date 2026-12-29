import type { IItem } from "@/core/models/items";
import type { LibraryConfig } from "@/modules/library/library.types";

export interface ItemDetailPageProps {
  config: LibraryConfig;
  item: IItem;
  onLaunch: (item: IItem) => void;
  onShortcuts: (item: IItem) => void;
}
