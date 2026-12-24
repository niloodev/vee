"use client";

import { useCallback, useEffect, useState } from "react";

import { useApp } from "@/modules/shell/store/appSlice";

import { BOOT_WAIT_MS } from "./BootGate.constants";

type BootPhase = "waiting" | "booting" | "exiting" | "done";

/** Opens straight into the app. The start up screen is for the first use, and for when the data takes long. */
export function useBootGate() {
  const { account, games, items, media } = useApp();
  const [phase, setPhase] = useState<BootPhase>("waiting");

  const ready = [account, games, items, media].every(
    ({ status }) => status !== "loading",
  );
  const isFirstUse = account.status === "ready" && account.data === null;

  if (phase === "waiting" && isFirstUse) setPhase("booting");
  else if (phase === "waiting" && ready) setPhase("done");

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setPhase((current) => (current === "waiting" ? "booting" : current)),
      BOOT_WAIT_MS,
    );
    return () => clearTimeout(timer);
  }, []);

  const startExit = useCallback(
    () => setPhase((current) => (current === "booting" ? "exiting" : current)),
    [],
  );
  const finishBoot = useCallback(() => setPhase("done"), []);

  return {
    isWaiting: phase === "waiting",
    isBooting: phase === "booting" || phase === "exiting",
    isOpen: phase === "exiting" || phase === "done",
    isFirstUse,
    ready,
    startExit,
    finishBoot,
  };
}
