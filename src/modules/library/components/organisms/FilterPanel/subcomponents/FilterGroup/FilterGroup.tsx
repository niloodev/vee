import type { FilterGroupProps } from "./FilterGroup.types";

export function FilterGroup({ label, children }: FilterGroupProps) {
  return (
    <div role="group" aria-label={label}>
      <span className="mb-2 block text-[10px] uppercase tracking-[0.14em] text-text-dim">
        {label}
      </span>
      {children}
    </div>
  );
}
