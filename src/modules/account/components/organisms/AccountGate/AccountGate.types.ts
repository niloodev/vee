import type { ReactNode } from "react";

export type AccountGateView = "app" | "welcome" | "error";

export interface AccountGateProps {
  children: ReactNode;
}
