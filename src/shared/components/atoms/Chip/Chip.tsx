import type { CSSProperties } from "react";

import { Icon } from "@/shared/components/atoms/Icon";

import type { ChipProps } from "./Chip.types";

export function Chip({
  label,
  selected,
  onClick,
  icon,
  color = "var(--vee-accent)",
}: ChipProps) {
  const glyph = selected ? "check" : icon;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      style={{ "--chip-color": color } as CSSProperties}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-[11px] py-[5px] font-mono text-[12px] transition-colors duration-200 ease-out ${
        selected
          ? "border-[var(--chip-color)] bg-[color-mix(in_srgb,var(--chip-color)_18%,transparent)] text-text-strong"
          : "border-border-strong bg-surface-raised text-text-body hover:text-text-strong"
      }`}
    >
      {glyph && <Icon name={glyph} size={12} />}
      {label}
    </button>
  );
}
