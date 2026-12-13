export type BadgeStatus =
  "watching" | "backlog" | "completed" | "dropped" | "installed" | "archived";

export interface StatusBadgeProps {
  status: BadgeStatus;
}
