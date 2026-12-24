import type { Message } from "@/shared/i18n";

export interface NotesSection {
  title: Message | null;
  /** Set when the title has no translation. */
  lang?: "en";
  items: string[];
}
