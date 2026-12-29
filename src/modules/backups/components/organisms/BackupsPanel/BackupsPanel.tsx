"use client";

import { Alert, AlertDialog, Button, Card, StatusDot } from "@niloodev/frog-ui";

import { RestoreDialog } from "@/modules/backups/components/organisms/RestoreDialog";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useBackupsPanel } from "./BackupsPanel.hook";
import { messages } from "./BackupsPanel.messages";

/** The daily copy to a folder, and the way back to any backup. */
export function BackupsPanel() {
  const t = useText();
  const {
    folder,
    isCopying,
    error,
    state,
    copies,
    chooseRef,
    turnOffRef,
    focusAfterDialog,
    choose,
    copyNow,
    isAskingToTurnOff,
    askToTurnOff,
    keepOn,
    turnOff,
    isRestoring,
    openRestore,
    closeRestore,
  } = useBackupsPanel();

  return (
    <div className="flex flex-col gap-4">
      <Card
        title={t(messages.folderTitle)}
        titleLevel={4}
        icon={<Icon name="folder" size={18} />}
        description={t(messages.folderAbout)}
        action={
          <StatusDot tone={state.tone} live={state.live} role="status">
            {t(state.label)}
          </StatusDot>
        }
      >
        <div className="flex flex-col gap-4">
          {error && <Alert tone="danger">{t(error)}</Alert>}

          {folder && (
            <div>
              <code className="block break-all font-mono text-[12px] text-text-body">
                {folder.folder}
              </code>
              <p className="mt-1 text-[12px] text-text-dim">{t(copies)}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {folder && (
              <Button
                variant="secondary"
                size="sm"
                onClick={copyNow}
                loading={isCopying}
              >
                {t(messages.copyNow)}
              </Button>
            )}
            <Button
              ref={chooseRef}
              variant="secondary"
              size="sm"
              icon={<Icon name="folder" size={14} />}
              onClick={choose}
            >
              {t(folder ? messages.change : messages.choose)}
            </Button>
            {folder && (
              <Button
                ref={turnOffRef}
                variant="ghost"
                size="sm"
                onClick={askToTurnOff}
              >
                {t(messages.turnOff)}
              </Button>
            )}
          </div>

          {folder && (
            <p className="text-[12px] leading-relaxed text-text-dim">
              {t(messages.about)}
            </p>
          )}
        </div>
      </Card>

      <Card
        title={t(messages.restoreTitle)}
        titleLevel={4}
        icon={<Icon name="undo" size={18} />}
        description={t(messages.restoreAbout)}
        action={
          <Button variant="secondary" size="sm" onClick={openRestore}>
            {t(messages.restore)}
          </Button>
        }
      />

      {isRestoring && <RestoreDialog onClose={closeRestore} />}

      <AlertDialog
        open={isAskingToTurnOff}
        title={t(messages.turnOffDialog)}
        description={t(messages.turnOffAbout)}
        cancelLabel={t(frogMessages.cancel)}
        confirmLabel={t(messages.turnOff)}
        onConfirm={turnOff}
        onOpenChange={whenClosed(keepOn)}
        finalFocus={focusAfterDialog}
      />
    </div>
  );
}
