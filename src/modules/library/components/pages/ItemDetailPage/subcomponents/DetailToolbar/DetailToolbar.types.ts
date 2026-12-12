export interface DetailToolbarProps {
  section: string;
  title: string;
  isArchived: boolean;
  onBack: () => void;
  onEdit: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}
