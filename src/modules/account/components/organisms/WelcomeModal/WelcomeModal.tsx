"use client";

import { Alert, Button, Stepper } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { GridBackground } from "@/shared/components/molecules";

import { frogMessages, useText } from "@/shared/i18n";

import { STEPS } from "./WelcomeModal.constants";
import { useWelcomeModal } from "./WelcomeModal.hook";
import { messages } from "./WelcomeModal.messages";
import type { WelcomeModalProps } from "./WelcomeModal.types";
import { WelcomeIntro, WelcomeProfile } from "./subcomponents";

export function WelcomeModal({ onComplete }: WelcomeModalProps) {
  const t = useText();
  const {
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
    isLast,
    canCancel,
  } = useWelcomeModal({ onComplete });

  return (
    <div
      data-domain="media"
      data-accent="custom"
      className="vee-scanlines relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background p-8 font-mono"
    >
      <GridBackground />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-[38px]"
      />

      <div className="relative z-[1] flex max-h-full w-[500px] max-w-[90vw] flex-col overflow-y-auto gap-6 rounded-lg border border-border-default bg-surface-card/90 p-7 shadow-[0_6px_20px_rgba(0,0,0,0.5)]">
        <div className="min-h-[260px]">
          {step === 0 && (
            <WelcomeIntro value={draft.language} onChange={setLanguage} />
          )}
          {step === 1 && (
            <WelcomeProfile
              draft={draft}
              setField={setField}
              samples={
                canCancel
                  ? undefined
                  : { checked: withSamples, onChange: setWithSamples }
              }
            />
          )}
        </div>

        {error && <Alert tone="danger">{t(error)}</Alert>}

        <Stepper
          steps={STEPS.map((label) => ({ label: t(label) }))}
          current={step}
          doneLabel={t(frogMessages.stepDone)}
          invalidLabel={t(frogMessages.stepInvalid)}
        />
        <div className="flex items-center gap-3">
          <div className="ml-auto flex gap-2">
            {canCancel && (
              <Button variant="ghost" onClick={leave} disabled={isSaving}>
                {t(messages.cancel)}
              </Button>
            )}

            {step > 0 && (
              <Button
                variant="ghost"
                icon={<Icon name="chevronLeft" size={14} />}
                onClick={back}
                disabled={isSaving}
              >
                {t(messages.back)}
              </Button>
            )}

            {!isLast && (
              <Button
                variant="primary"
                iconRight={<Icon name="chevronRight" size={15} />}
                onClick={next}
                disabled={!canAdvance}
              >
                {t(step === 0 ? messages.start : messages.next)}
              </Button>
            )}

            {isLast && (
              <Button
                variant="primary"
                icon={<Icon name="check" size={15} />}
                onClick={handleSubmit}
                disabled={isSaving || !canAdvance}
              >
                {t(messages.enter)}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
