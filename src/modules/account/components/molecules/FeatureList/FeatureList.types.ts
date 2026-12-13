import type { IconName } from "@/shared/components/atoms";
import type { Message } from "@/shared/i18n";

export interface FeatureItem {
  icon: IconName;
  text: Message;
}

export interface FeatureListProps {
  items: FeatureItem[];
}
