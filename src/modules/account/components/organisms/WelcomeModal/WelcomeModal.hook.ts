"use client";

import { useCallback, useMemo, useState } from "react";

import type { AccountDraft } from "@/modules/account/account.types";
import { createAccount } from "@/modules/account/services";
import { addSampleItems } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import { DEFAULT_DRAFT, STEP_COUNT } from "./WelcomeModal.constants";
import type { WelcomeModalProps } from "./WelcomeModal.types";

export function useWelcomeModal({ onComplete }: WelcomeModalProps) {
  const { account, setAccount, setItems } = useApp();
  const current = account.data;
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AccountDraft>(() =>
    current
      ? {
          username: current.username,
          displayName: current.displayName,
          avatar: current.avatar,
        }
      : DEFAULT_DRAFT,
  );
  const [withSamples, setWithSamples] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = useCallback(
    <K extends keyof AccountDraft>(key: K, value: AccountDraft[K]) =>
      setDraft((current) => ({ ...current, [key]: value })),
    [],
  );

  const canAdvance = useMemo(() => {
    if (step === 1)
      return draft.displayName.trim() !== "" && draft.username.trim() !== "";
    return true;
  }, [step, draft.displayName, draft.username]);

  const back = useCallback(() => {
    setError(null);
    setStep((current) => Math.max(0, current - 1));
  }, []);
  const next = useCallback(() => {
    setError(null);
    setStep((current) => Math.min(STEP_COUNT - 1, current + 1));
  }, []);

  const handleSubmit = useCallback(async () => {
    setIsSaving(true);
    setError(null);

    if (withSamples) {
      const samples = await addSampleItems({ setItems });
      setWithSamples(false);
      if (!samples.ok) {
        setIsSaving(false);
        setError(`${samples.error}. Enter again to go on without the samples`);
        return;
      }
    }

    const result = await createAccount({ data: draft, current, setAccount });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    onComplete?.();
  }, [draft, current, withSamples, setAccount, setItems, onComplete]);

  return {
    step,
    draft,
    withSamples,
    setWithSamples,
    isSaving,
    error,
    setField,
    canAdvance,
    back,
    next,
    handleSubmit,
    isLast: step === STEP_COUNT - 1,
    canCancel: current !== null,
  };
}
