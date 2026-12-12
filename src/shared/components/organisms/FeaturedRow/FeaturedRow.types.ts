import type { DashboardFeatured } from "@/shared/types";

export interface FeaturedRowProps {
  featured: DashboardFeatured;
  onOpen: (id: number) => void;
  onAction: (id: number) => void;
}
