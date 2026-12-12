import { Icon } from "@/shared/components/atoms/Icon";

import type { IconButtonProps } from "./IconButton.types";

export function IconButton({
  icon,
  label,
  active,
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid h-[30px] w-[30px] flex-none cursor-pointer place-items-center rounded-sm border transition-colors duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-45 ${
        active
          ? "border-accent-dim bg-accent-deep text-accent"
          : "border-border-default bg-surface-raised text-text-body hover:border-border-strong hover:text-text-strong"
      } ${className ?? ""}`}
      {...props}
    >
      <Icon name={icon} size={15} />
    </button>
  );
}
