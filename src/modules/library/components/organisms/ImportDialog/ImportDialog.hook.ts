"use client";

import { useEffect, useRef, useState } from "react";

import { importLibrary, readImport } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import { useReturnFocus } from "@/shared/hooks";

import type { ImportDialogProps, ImportStep } from "./ImportDialog.types";

export function useImportDialog({ file, onClose }: ImportDialogProps) {
  useReturnFocus();
  const { items, setItems, setMonthMinutes } = useApp();
  const [step, setStep] = useState<ImportStep>({ name: "reading" });
  const current = useRef(items.data);

  useEffect(() => {
    let active = true;
    readImport(file, current.current).then((result) => {
      if (!active) return;
      setStep(
        result.ok
          ? { name: "ready", plan: result.plan }
          : { name: "failed", error: result.error },
      );
    });
    return () => {
      active = false;
    };
  }, [file]);

  const start = async () => {
    if (step.name !== "ready") return;
    const { plan } = step;
    setStep({ name: "importing", plan });
    const result = await importLibrary({ plan, setItems, setMonthMinutes });
    setStep(
      result.ok
        ? { name: "done", report: result.report }
        : { name: "failed", error: result.error },
    );
  };

  const isBusy = step.name === "importing";

  return {
    step,
    start,
    isBusy,
    canStart:
      step.name === "ready" &&
      step.plan.created.length +
        step.plan.updated.length +
        step.plan.progress.length >
        0,
    close: () => {
      if (!isBusy) onClose();
    },
  };
}
