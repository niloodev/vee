"use client";

import {
  Alert,
  Button,
  Dialog,
  List,
  PasswordInput,
  VisuallyHidden,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useKeyDialog } from "./KeyDialog.hook";
import { messages } from "./KeyDialog.messages";
import type { KeyDialogProps } from "./KeyDialog.types";

/** Walks the person from never having seen a key to one that works. */
export function KeyDialog(props: KeyDialogProps) {
  const t = useText();
  const { guide, onClose } = props;
  const {
    key,
    isTesting,
    error,
    pageError,
    inputRef,
    canTest,
    change,
    paste,
    submit,
    openPage,
  } = useKeyDialog(props);

  return (
    <Dialog
      open
      closeLabel={t(frogMessages.closeDialog)}
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog(guide.name))}
    >
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <List
          marker="none"
          items={guide.steps.map((step, index) => ({
            id: index,
            content: (
              <span className="flex gap-3 text-[13px] leading-relaxed">
                <span className="font-pixel text-[20px] leading-none text-accent-text">
                  {index + 1}
                </span>
                {t(step)}
              </span>
            ),
          }))}
        />
        <div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Icon name="externalLink" size={14} />}
            onClick={openPage}
            data-autofocus
          >
            {t(messages.openPage)}
          </Button>
        </div>
        {pageError && <Alert tone="danger">{t(pageError)}</Alert>}
        <PasswordInput
          ref={inputRef}
          error={error ? t(error) : undefined}
          label={t(messages.field)}
          hint={t(isTesting ? messages.testing : messages.fieldHint)}
          revealLabel={t(frogMessages.reveal)}
          capsLockLabel={t(frogMessages.capsLock)}
          autoComplete="off"
          maxLength={guide.maxLength}
          value={key}
          readOnly={isTesting}
          onChange={(event) => change(event.target.value)}
          onPaste={paste}
        />
        <VisuallyHidden role="status">
          {isTesting ? t(messages.testing) : null}
        </VisuallyHidden>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t(messages.cancel)}
          </Button>
          <Button
            type="submit"
            variant="primary"
            icon={<Icon name="check" size={14} />}
            loading={isTesting}
            disabled={!canTest}
          >
            {t(messages.test)}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
