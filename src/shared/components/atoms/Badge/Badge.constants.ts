import type { BadgeStatus } from "./Badge.types";

export const BADGE_STATUSES: Record<
  BadgeStatus,
  { color: string; border: string; label: string }
> = {
  watching: {
    color: "var(--vee-accent)",
    border: "var(--vee-accent-dim)",
    label: "Watching",
  },
  backlog: {
    color: "var(--vee-amber)",
    border: "color-mix(in srgb, var(--vee-amber) 50%, transparent)",
    label: "Backlog",
  },
  completed: {
    color: "var(--vee-cyan)",
    border: "color-mix(in srgb, var(--vee-cyan) 50%, transparent)",
    label: "Completed",
  },
  dropped: {
    color: "var(--vee-red)",
    border: "color-mix(in srgb, var(--vee-red) 50%, transparent)",
    label: "Dropped",
  },
  installed: {
    color: "var(--vee-accent)",
    border: "var(--vee-accent-dim)",
    label: "Installed",
  },
  archived: {
    color: "var(--vee-fg-muted)",
    border: "var(--vee-line-strong)",
    label: "Archived",
  },
};
