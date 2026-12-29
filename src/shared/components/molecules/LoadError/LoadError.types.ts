import type { ReactNode } from "react";

export interface LoadErrorProps {
  message: string;
  hint: string;
  onRetry: () => void;
  /** Another way out, beside trying again. */
  action?: ReactNode;
}
