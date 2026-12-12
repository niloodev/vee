import type { ReactNode } from "react";

export interface CopyFieldProps {
  label: string;
  value: string;
  onCopy: (value: string) => void;
  action?: ReactNode;
}
