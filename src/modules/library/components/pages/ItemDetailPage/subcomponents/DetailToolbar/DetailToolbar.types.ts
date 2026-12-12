export interface DetailToolbarProps {
  section: string;
  title: string;
  error: string | null;
  isArchived: boolean;
  onBack: () => void;
  onEdit: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}
