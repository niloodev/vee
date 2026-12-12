import type { ButtonHTMLAttributes } from "react";

import type { IconName } from "@/shared/components/atoms/Icon";

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label"
> {
  icon: IconName;
  label: string;
  active?: boolean;
}
