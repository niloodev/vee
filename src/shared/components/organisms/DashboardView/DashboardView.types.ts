import type { ReactNode } from "react";

import type { DashboardFeatured, StatDef } from "@/shared/types";

export interface DashboardViewProps {
  toolbar: ReactNode;
  eyebrow: string;
  heading: string;
  subtitle: string;
  stats?: StatDef[];
  featured?: DashboardFeatured;
  onOpen: (id: number) => void;
  onAction: (id: number) => void;
  children: ReactNode;
}
