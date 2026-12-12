import type { IItem } from "@/core/models/items";
import type { LibraryConfig } from "@/modules/library/library.types";
import type { ModulePageProps } from "@/shared/types";

export interface LibraryPageProps extends ModulePageProps {
  config: LibraryConfig;
  onLaunch: (item: IItem) => void;
}
