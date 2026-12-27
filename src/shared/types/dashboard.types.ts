import type { Tone } from "@niloodev/frog-ui";

import type { BadgeStatus, IconName } from "@/shared/components/atoms";

export interface StatDef {
  icon: IconName;
  label: string;
  value: string | number;
  unit?: string;
  tone: Tone;
}

export interface TypeChip {
  label: string;
  icon: IconName;
  tone: Tone;
}

export interface CardProgress {
  value: number;
  total: number;
  unit: string;
  pct: number;
  /** Seen against the total, such as "3/10 eps". */
  text: string;
}

export interface IconChip {
  src?: string;
  initials: string;
}

export interface CardModel {
  id: number;
  kind: "media" | "games";
  title: string;
  cover?: string;
  status: BadgeStatus;
  typeChip?: TypeChip;
  rating: number;
  year?: number;
  subtitle?: string;
  meta?: string;
  /** The line of the list, in place of the subtitle. */
  detail?: string;
  progress?: CardProgress;
  iconChip?: IconChip;
  ready?: boolean;
  color?: string;
}

export interface FeaturedModel {
  id: number;
  title: string;
  /** The wide cover, or the standing one when there is none. */
  image?: string;
  tone: Tone;
  color?: string;
  eyebrowIcon?: IconName;
  eyebrowLabel?: string;
  caption?: string;
  progress?: CardProgress;
  iconChip?: IconChip;
  meta?: { genres?: string; lastPlayed?: string };
  /** Button beside the title, such as Launch. Without it, the card only opens the item. */
  actionLabel?: string;
}

export interface DashboardFeatured {
  title: string;
  icon: IconName;
  items: FeaturedModel[];
}
