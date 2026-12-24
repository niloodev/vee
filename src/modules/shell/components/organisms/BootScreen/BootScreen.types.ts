import type { Message } from "@/shared/i18n";

export type BootDomain = "media" | "games";

export interface BootLine {
  label: Message;
  dots?: string;
  ok?: boolean;
  domain: BootDomain;
}

export interface BootScreenProps {
  ready?: boolean;
  /** Plays every line before it leaves. Without it, the screen is only a loading one and leaves as soon as the data is ready. */
  full?: boolean;
  onExit?: () => void;
  onDone?: () => void;
}
