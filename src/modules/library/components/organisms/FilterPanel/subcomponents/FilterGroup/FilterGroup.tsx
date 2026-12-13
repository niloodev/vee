import type { FilterGroupProps } from "./FilterGroup.types";

export function FilterGroup({
  label,
  isNamedInside = false,
  children,
}: FilterGroupProps) {
  return (
    <div
      role={isNamedInside ? undefined : "group"}
      aria-label={isNamedInside ? undefined : label}
    >
      <span
        aria-hidden={isNamedInside || undefined}
        className="mb-2 block text-[10px] uppercase tracking-[0.14em] text-text-dim"
      >
        {label}
      </span>
      {children}
    </div>
  );
}
