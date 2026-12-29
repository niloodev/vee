"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { AccountDraft } from "@/modules/account/account.types";
import { createAccount } from "@/modules/account/services";
import { addSampleItems } from "@/modules/library/services";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import type { LanguagePreference, Message } from "@/shared/i18n";

import { DEFAULT_DRAFT, STEP_COUNT } from "./WelcomeModal.constants";
import { messages } from "./WelcomeModal.messages";
import type { WelcomeModalProps } from "./WelcomeModal.types";

export function useWelcomeModal({ onComplete }: WelcomeModalProps) {
  const { account, integrations, setAccount, setItems, setPreviewLanguage } =
    useApp();
  const store = useAppStore();
  const current = account.data;
  const [step, setStep] = useState(0);
  const stepRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);
  const [draft, setDraft] = useState<AccountDraft>(() =>
    current
      ? {
          username: current.username,
          displayName: current.displayName,
          avatar: current.avatar,
          language: current.language,
        }
      : DEFAULT_DRAFT,
  );
  const [withSamples, setWithSamples] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [error, setError] = useState<Message | null>(null);

  /** The button that moved on is gone in the next step, and the focus would go with it. */
  useEffect(() => {
    if (shownStep.current !== step) stepRef.current?.focus();
    shownStep.current = step;
  }, [step]);

  const setField = useCallback(
    <K extends keyof AccountDraft>(key: K, value: AccountDraft[K]) =>
      setDraft((current) => ({ ...current, [key]: value })),
    [],
  );

  const setLanguage = useCallback(
    (language: LanguagePreference) => {
      setField("language", language);
      setPreviewLanguage(language);
    },
    [setField, setPreviewLanguage],
  );

  /** Who leaves in the middle of a connection goes on with it in Settings. */
  const leave = useCallback(() => {
    setPreviewLanguage(null);
    onComplete?.();
    const { integrations: latest, openAccountTab } = store.getState();
    const isHalfway =
      latest.preview !== null ||
      Object.values(latest.services).some(({ activity }) =>
        ["connecting", "reading"].includes(activity.status),
      );
    if (isHalfway) openAccountTab(INTEGRATIONS_TAB);
  }, [setPreviewLanguage, onComplete, store]);

  const hasAccounts = Object.values(integrations.services).some(
    ({ integration, activity }) => integration || activity.status !== "idle",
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
      const samples = await addSampleItems({
        current: store.getState().items.data,
        setItems,
      });
      setWithSamples(false);
      if (!samples.ok) {
        setIsSaving(false);
        setError(messages.samplesFailed(samples.error));
        return;
      }
    }

    const result = await createAccount({ data: draft, current, setAccount });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    leave();
  }, [draft, current, withSamples, setAccount, setItems, leave, store]);

  return {
    stepRef,
    step,
    draft,
    withSamples,
    setWithSamples,
    isSaving,
    error,
    setField,
    setLanguage,
    leave,
    canAdvance,
    back,
    next,
    handleSubmit,
    hasAccounts,
    isLast: step === STEP_COUNT - 1,
    canCancel: current !== null,
    isRestoring,
    openRestore: () => setIsRestoring(true),
    closeRestore: () => setIsRestoring(false),
  };
}
