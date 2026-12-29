import { Alert, Button, Dialog } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { messages } from "./LaunchDialog.messages";
import type { LaunchDialogProps } from "./LaunchDialog.types";

export function LaunchDialog({
  prompt,
  onConfirm,
  onSeeGame,
  onClose,
}: LaunchDialogProps) {
  const t = useText();
  const { game, command, error } = prompt;

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog)}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant={error && !onSeeGame ? "primary" : "ghost"}
            onClick={onClose}
          >
            {t(error ? messages.close : messages.cancel)}
          </Button>
          {error && onSeeGame && (
            <Button variant="primary" onClick={onSeeGame}>
              {t(messages.seeGame)}
            </Button>
          )}
          {!error && (
            <Button
              variant="primary"
              icon={<Icon name="play" size={14} />}
              onClick={onConfirm}
            >
              {t(messages.trust)}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-[13px] leading-relaxed text-text-body">
        {error ? (
          <Alert tone="danger">{t(error)}</Alert>
        ) : (
          <>
            <p>
              <strong className="text-text-strong">{game?.title}</strong>{" "}
              {t(messages.warning)}
            </p>
            <code className="max-h-[160px] overflow-y-auto break-all rounded-sm border border-border-default bg-surface-well p-3 text-[12px] text-text-strong">
              {command}
            </code>
          </>
        )}
      </div>
    </Dialog>
  );
}
