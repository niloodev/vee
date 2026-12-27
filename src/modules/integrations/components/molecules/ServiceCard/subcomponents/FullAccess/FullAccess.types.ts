import type { Message } from "@/shared/i18n";

export interface FullAccessProps {
  label: Message;
  about: Message;
  onConnect: () => void;
}
