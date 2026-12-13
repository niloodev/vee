"use client";

import {
  Alert,
  Button,
  Card,
  GridBackground,
  Scanlines,
  Stepper,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";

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
      className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background p-8 font-mono"
    >
      <GridBackground interactive fade />
      <Scanlines />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-[38px]"
      />

      <Card className="relative z-[1] max-h-full w-[500px] max-w-[90vw] overflow-y-auto">
        <div className="flex flex-col gap-6">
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
      </Card>
    </div>
  );
}
