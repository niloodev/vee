export type BadgeStatus =
  | "watching"
  | "backlog"
  | "completed"
  | "dropped"
  | "installed"
  | "uninstalled"
  | "archived";

export interface StatusBadgeProps {
  status: BadgeStatus;
}
