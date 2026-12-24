"use client";

import {
  BootLog,
  Card,
  GridBackground,
  Logo,
  ProgressBar,
  Scanlines,
  Text,
  VisuallyHidden,
} from "@niloodev/frog-ui";

import { PlayMark } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { BOOT_START_DELAY_MS, BOOT_STEP_MS } from "./BootScreen.constants";
import { useBootScreen } from "./BootScreen.hook";
import { messages } from "./BootScreen.messages";
import type { BootScreenProps } from "./BootScreen.types";

export function BootScreen({ ready, full, onExit, onDone }: BootScreenProps) {
  const t = useText();
  const {
    lines,
    pct,
    powersOn,
    exiting,
    phase,
    caption,
    announcement,
    onLine,
    onLogDone,
  } = useBootScreen({
    ready,
    full,
    onExit,
    onDone,
  });

  return (
    <div
      data-domain={phase}
      data-accent="custom"
      className={`fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-background font-mono transition-opacity duration-(--frog-dur-slow) ease-in-out ${
        exiting
          ? "pointer-events-none motion-safe:animate-boot-exit motion-reduce:opacity-0"
          : powersOn
            ? "motion-safe:animate-boot-power"
            : ""
      }`}
    >
      <GridBackground interactive fade />
      <Scanlines />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-11"
      />

      <div className="relative z-[6] flex w-[440px] max-w-[88vw] flex-col items-center gap-7">
        <Logo
          name="VEE"
          mark={<PlayMark size={32} animated />}
          size="xl"
          cursor
        />

        <Card className="w-full">
          <BootLog
            lines={lines}
            prompt=">"
            interval={BOOT_STEP_MS}
            delay={BOOT_START_DELAY_MS}
            reserve
            onLine={onLine}
            onDone={onLogDone}
          />
          <ProgressBar
            variant="bar"
            size="sm"
            aria-label={t(messages.progress)}
            value={pct}
            max={100}
            valueText
            className="mt-4"
          />
        </Card>

        <Text as="p" size="xs" color="accent" aria-hidden>
          {t(caption)}
        </Text>
        <VisuallyHidden role="status">
          {announcement && t(announcement)}
        </VisuallyHidden>
      </div>
    </div>
  );
}
