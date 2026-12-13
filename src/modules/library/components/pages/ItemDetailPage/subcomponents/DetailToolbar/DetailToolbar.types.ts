import type { Message } from "@/shared/i18n";

export interface DetailToolbarProps {
  section: string;
  title: string;
  error: Message | null;
  isArchived: boolean;
  onBack: () => void;
  onEdit: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}
