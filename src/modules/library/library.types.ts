import type { IItem } from "@/core/models/items";
import type { IconName } from "@/shared/components/atoms";
import type {
  CardModel,
  DashboardFeatured,
  DomainId,
  ModuleDescriptor,
  StatDef,
} from "@/shared/types";

export interface LibraryTab {
  heading: string;
  subtitle: string;
  matches: (item: IItem) => boolean;
}

export interface LibraryTypeOption {
  value: string;
  icon: IconName;
  color: string;
}

export interface LibraryDashboard {
  stats: StatDef[];
  featured?: DashboardFeatured;
}

export interface LibraryConfig {
  domain: DomainId;
  label: string;
  noun: { one: string; many: string };
  searchLabel: string;
  addLabel: string;
  gridTitle: string;
  emptyLabel: string;
  emptyHint: string;
  tabs: Record<string, LibraryTab>;
  types: LibraryTypeOption[];
  buildDashboard: (
    items: IItem[],
    monthMinutes: number | null,
  ) => LibraryDashboard;
  toCards: (items: IItem[]) => CardModel[];
}

export interface LibraryModule extends ModuleDescriptor {
  library: LibraryConfig;
}
