import type { Tone } from "@niloodev/frog-ui";
import type { IItem } from "@/core/models/items";
import type { IconName } from "@/shared/components/atoms";
import type { Message, Translate } from "@/shared/i18n";
import type {
  CardModel,
  DashboardFeatured,
  DomainId,
  ModuleDescriptor,
  StatDef,
} from "@/shared/types";

export interface LibraryNoun {
  one: Message;
  many: Message;
}

export interface LibraryTab {
  heading: Message;
  subtitle: Message;
  matches: (item: IItem) => boolean;
  /** Where its titles come from, when that is not obvious in an empty tab. */
  emptyHint?: Message;
}

export interface LibraryTypeOption {
  value: string;
  label: Message;
  icon: IconName;
  tone: Tone;
}

export interface LibraryDashboard {
  stats: StatDef[];
  featured?: DashboardFeatured;
}

export interface LibraryConfig {
  domain: DomainId;
  label: Message;
  noun: LibraryNoun;
  searchLabel: Message;
  addLabel: Message;
  gridTitle: Message;
  emptyLabel: Message;
  emptyHint: Message;
  tabs: Record<string, LibraryTab>;
  /** Empty when the domain has no types. */
  types: LibraryTypeOption[];
  buildDashboard: (
    items: IItem[],
    t: Translate,
    monthMinutes: number | null,
  ) => LibraryDashboard;
  toCards: (items: IItem[], t: Translate) => CardModel[];
}

export interface LibraryModule extends ModuleDescriptor {
  library: LibraryConfig;
}
