import type { IconName } from "@/shared/components/atoms/Icon";

export interface ChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: IconName;
  color?: string;
}
