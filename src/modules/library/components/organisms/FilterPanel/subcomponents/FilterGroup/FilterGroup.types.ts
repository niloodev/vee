import type { ReactNode } from "react";

export interface FilterGroupProps {
  label: string;
  /** The control inside already carries the name, so the group does not repeat it. */
  isNamedInside?: boolean;
  children: ReactNode;
}
