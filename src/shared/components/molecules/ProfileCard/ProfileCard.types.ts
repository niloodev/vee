export interface ProfileCardProps {
  name: string;
  username?: string;
  avatar?: string;
  caption?: string;
  onOpenSettings?: () => void;
}
