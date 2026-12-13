import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import type { FeatureListProps } from "./FeatureList.types";

export function FeatureList({ items }: FeatureListProps) {
  const t = useText();

  return (
    <ul className="flex flex-col gap-[9px]">
      {items.map((item) => (
        <li key={item.icon} className="flex items-center gap-[11px]">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border border-border-default bg-surface-well text-accent-text">
            <Icon name={item.icon} size={14} />
          </span>
          <span className="text-[12.5px] text-text-body">{t(item.text)}</span>
        </li>
      ))}
    </ul>
  );
}
