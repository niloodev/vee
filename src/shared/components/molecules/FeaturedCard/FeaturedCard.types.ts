import type { FeaturedModel, MenuContent } from "@/shared/types";

export interface FeaturedCardProps {
  model: FeaturedModel;
  onOpen: () => void;
  onAction: () => void;
  menu: () => MenuContent | null;
}
