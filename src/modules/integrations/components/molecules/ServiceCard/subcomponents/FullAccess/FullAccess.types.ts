import type { Message } from "@/shared/i18n";

export interface FullAccessProps {
  label: Message;
  about: Message;
  onConnect: () => void;
  /** For a service that also takes a key of the person. */
  onUseKey?: () => void;
}
