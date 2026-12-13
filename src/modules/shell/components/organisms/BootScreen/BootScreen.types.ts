import type { Message } from "@/shared/i18n";

export type BootDomain = "media" | "games";

export interface BootLine {
  label: Message;
  dots?: string;
  ok?: boolean;
  ready?: boolean;
  domain: BootDomain;
}

export interface BootScreenProps {
  ready?: boolean;
  onExit?: () => void;
  onDone?: () => void;
}
