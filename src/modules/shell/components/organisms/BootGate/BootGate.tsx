"use client";

import { BootScreen } from "@/modules/shell/components/organisms/BootScreen";

import { useBootGate } from "./BootGate.hook";
import type { BootGateProps } from "./BootGate.types";

export function BootGate({ children }: BootGateProps) {
  const {
    isWaiting,
    isBooting,
    isOpen,
    isFirstUse,
    ready,
    startExit,
    finishBoot,
  } = useBootGate();

  return (
    <>
      {isWaiting && (
        <div data-tauri-drag-region className="fixed inset-0 bg-background" />
      )}
      {isOpen && children}
      {isBooting && (
        <BootScreen
          ready={ready}
          full={isFirstUse}
          onExit={startExit}
          onDone={finishBoot}
        />
      )}
    </>
  );
}
