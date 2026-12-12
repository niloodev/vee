import type { ReactNode } from "react";

import type { DashboardFeatured, StatDef } from "@/shared/types";

export interface DashboardViewProps {
  toolbar: ReactNode;
  eyebrow: string;
  heading: string;
  subtitle: string;
  stats?: StatDef[];
  featured?: DashboardFeatured;
  children: ReactNode;
}
