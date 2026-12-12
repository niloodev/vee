import { Icon } from "@/shared/components/atoms";

import type { StatTileProps } from "./StatTile.types";

export function StatTile({ icon, label, value, unit, accent }: StatTileProps) {
  return (
    <div className="relative overflow-hidden rounded-md border border-border-default bg-surface-card px-4 pb-3.5 pt-[15px]">
      <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-text-dim">
        <span className="flex" style={{ color: accent }}>
          <Icon name={icon} size={13} />
        </span>
        {label}
      </div>
      <div className="whitespace-nowrap font-pixel text-[40px] leading-[0.8] text-text-strong">
        {value}
        {unit && value !== "-" && (
          <span className="ml-[3px] font-mono text-[13px] text-text-dim">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
