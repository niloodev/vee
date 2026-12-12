"use client";

import { WelcomeModal } from "@/modules/account/components/organisms/WelcomeModal";

import { useAccountGate } from "./AccountGate.hook";
import type { AccountGateProps } from "./AccountGate.types";
import { AccountLoadError } from "./subcomponents";

export function AccountGate({ children }: AccountGateProps) {
  const { view, finishWelcome, retry } = useAccountGate();

  if (view === "error") return <AccountLoadError onRetry={retry} />;
  if (view === "welcome") return <WelcomeModal onComplete={finishWelcome} />;
  return <>{children}</>;
}
