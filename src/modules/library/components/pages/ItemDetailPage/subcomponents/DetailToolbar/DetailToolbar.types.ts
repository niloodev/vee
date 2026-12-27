import type { Message } from "@/shared/i18n";

export interface DetailToolbarProps {
  section: string;
  title: string;
  error: Message | null;
  isArchived: boolean;
  onBack: () => void;
  /** The same title in another service, when it came from one. */
  outside?: { label: string; onSelect: () => void };
  onEdit: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}
