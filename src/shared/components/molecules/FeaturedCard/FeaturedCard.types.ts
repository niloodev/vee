import type { FeaturedModel } from "@/shared/types";

export interface FeaturedCardProps {
  model: FeaturedModel;
  onOpen: () => void;
  onAction: () => void;
}
