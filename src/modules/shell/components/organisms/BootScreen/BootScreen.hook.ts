"use client";

import { useEffect, useMemo, useState } from "react";

import { useText } from "@/shared/i18n";

import {
  BOOT_EXIT_MS,
  BOOT_HOLD_MS,
  BOOT_LINES,
  BOOT_REDUCED_EXIT_MS,
  BOOT_REDUCED_HOLD_MS,
} from "./BootScreen.constants";
import { messages } from "./BootScreen.messages";
import type { BootScreenProps } from "./BootScreen.types";

export function useBootScreen({
  ready = true,
  full = true,
  onExit,
  onDone,
}: BootScreenProps) {
  const t = useText();
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true,
    [],
  );

  const [powersOn] = useState(full);
  const [shown, setShown] = useState(0);
  const [logDone, setLogDone] = useState(false);
  const [animationDone, setAnimationDone] = useState(false);

  const exiting = ready && (animationDone || !full);

  useEffect(() => {
    if (!logDone) return;

    const holdMs = prefersReducedMotion ? BOOT_REDUCED_HOLD_MS : BOOT_HOLD_MS;
    const timer = setTimeout(() => setAnimationDone(true), holdMs);

    return () => clearTimeout(timer);
  }, [logDone, prefersReducedMotion]);

  useEffect(() => {
    if (!exiting) return;

    onExit?.();

    const exitMs = prefersReducedMotion ? BOOT_REDUCED_EXIT_MS : BOOT_EXIT_MS;
    const timer = setTimeout(() => onDone?.(), exitMs);

    return () => clearTimeout(timer);
  }, [exiting, prefersReducedMotion, onExit, onDone]);

  const revealed = Math.min(shown, BOOT_LINES.length);
  const current = BOOT_LINES[Math.max(0, revealed - 1)];
  const phase = current?.domain ?? "media";
  const waiting = animationDone && !ready;
  const loading = waiting || (!ready && !full && revealed > 0);
  const complete = ready && (revealed >= BOOT_LINES.length || !full);
  const pct = complete
    ? 100
    : Math.min(Math.round((revealed / BOOT_LINES.length) * 100), 99);
  const caption = complete
    ? messages.done
    : waiting
      ? messages.syncing
      : revealed === 0
        ? messages.booting
        : current.label;

  const lines = BOOT_LINES.map(
    (line) => `${t(line.label)}${line.dots ?? ""}${line.ok ? " ok" : ""}`,
  );

  return {
    lines,
    pct,
    powersOn,
    exiting,
    phase,
    caption,
    announcement: complete ? messages.done : loading ? messages.syncing : null,
    onLine: setShown,
    onLogDone: () => setLogDone(true),
  };
}
