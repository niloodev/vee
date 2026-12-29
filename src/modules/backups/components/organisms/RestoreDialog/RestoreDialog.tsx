"use client";

import {
  Alert,
  AlertDialog,
  Button,
  DataTable,
  DescriptionList,
  Dialog,
  EmptyState,
  Spinner,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { LIST_HEIGHT } from "./RestoreDialog.constants";
import { useRestoreDialog } from "./RestoreDialog.hook";
import { messages } from "./RestoreDialog.messages";
import type { RestoreDialogProps } from "./RestoreDialog.types";
import { idOf, originOf, whenOf } from "./RestoreDialog.utils";

/** Every backup within reach. Opening one shows what it has before anything changes. */
export function RestoreDialog({ onClose }: RestoreDialogProps) {
  const t = useText();
  const {
    step,
    files,
    columns,
    errors,
    isLoading,
    hasFiles,
    isEmpty,
    isFolderGone,
    isChecking,
    isCheckingPicked,
    current,
    chooseFileRef,
    openBackup,
    chooseFile,
    restore,
    giveUp,
    labels,
  } = useRestoreDialog();

  return (
    <>
      <Dialog
        open
        size="lg"
        closeLabel={t(frogMessages.closeDialog)}
        onOpenChange={whenClosed(onClose)}
        title={t(messages.dialog)}
        description={t(messages.about)}
        footer={
          <div className="flex items-center gap-2">
            <p
              role="status"
              className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-text-body"
            >
              {isChecking && (
                <>
                  <Spinner size="sm" label={null} />
                  {t(messages.checking)}
                </>
              )}
            </p>
            <Button variant="ghost" onClick={onClose}>
              {t(messages.close)}
            </Button>
            <Button
              ref={chooseFileRef}
              variant={isEmpty ? "primary" : "secondary"}
              icon={<Icon name="folder" size={14} />}
              onClick={chooseFile}
              loading={isCheckingPicked}
            >
              {t(messages.chooseFile)}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {errors.map((error) => (
            <Alert key={error.en} tone="danger">
              {t(error)}
            </Alert>
          ))}
          {isFolderGone && (
            <Alert tone="warning">{t(messages.folderGone)}</Alert>
          )}
          <div role="status" className="contents">
            {isEmpty && (
              <EmptyState title={t(messages.none)}>
                {t(messages.noneHint)}
              </EmptyState>
            )}
          </div>
          {(isLoading || hasFiles) && (
            <DataTable
              caption={t(messages.caption)}
              hideCaption
              size="sm"
              maxHeight={LIST_HEIGHT}
              columns={columns}
              rows={files}
              rowId={idOf}
              onRowOpen={openBackup}
              loading={isLoading}
              labels={labels}
            />
          )}
        </div>
      </Dialog>

      {step.name === "confirming" && (
        <AlertDialog
          open
          tone="warning"
          title={t(messages.confirmDialog)}
          description={t(current ? messages.replaces : messages.brings)}
          cancelLabel={t(frogMessages.cancel)}
          confirmLabel={t(messages.confirm)}
          onConfirm={restore}
          onOpenChange={whenClosed(giveUp)}
        >
          <div className="flex flex-col gap-3">
            <DescriptionList
              direction="column"
              items={[
                {
                  label: t(whenOf(step.file)),
                  value: t(
                    messages.contents(step.contents.media, step.contents.games),
                  ),
                },
                {
                  label: t(messages.origin),
                  value: t(originOf(step.file)),
                },
                ...(current
                  ? [
                      {
                        label: t(messages.now),
                        value: t(
                          messages.contents(current.media, current.games),
                        ),
                      },
                    ]
                  : []),
              ]}
            />
            {step.file.place !== "computer" && <p>{t(messages.fromOutside)}</p>}
          </div>
        </AlertDialog>
      )}
    </>
  );
}
