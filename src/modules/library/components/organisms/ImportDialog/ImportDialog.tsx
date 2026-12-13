"use client";

import { Alert, Button, Dialog } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { messages } from "./ImportDialog.messages";
import { useImportDialog } from "./ImportDialog.hook";
import type { ImportDialogProps } from "./ImportDialog.types";
import { ImportCounts, ProblemList } from "./subcomponents";

export function ImportDialog(props: ImportDialogProps) {
  const t = useText();
  const { file } = props;
  const { step, start, isBusy, canStart, close } = useImportDialog(props);
  const isOver = step.name === "done" || step.name === "failed";

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(close)}
      title={t(messages.dialog)}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant={isOver ? "primary" : "ghost"}
            onClick={close}
            disabled={isBusy}
          >
            {t(isOver ? messages.close : messages.cancel)}
          </Button>
          {!isOver && (
            <Button
              variant="primary"
              icon={<Icon name="upload" size={14} />}
              onClick={start}
              disabled={!canStart}
            >
              {t(isBusy ? messages.importing : messages.import)}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-5 text-[13px] leading-relaxed text-text-body">
        <p className="truncate text-text-strong" title={file.name}>
          {file.name}
        </p>

        {step.name === "reading" && <p role="status">{t(messages.reading)}</p>}
        {step.name === "failed" && <Alert tone="danger">{t(step.error)}</Alert>}

        {(step.name === "ready" || step.name === "importing") && (
          <>
            {step.name === "ready" && !canStart && (
              <Alert tone="warning">{t(messages.nothing)}</Alert>
            )}
            <ImportCounts
              created={step.plan.created.length}
              updated={step.plan.updated.length}
            />
            <ProblemList
              title={t(messages.leftOut)}
              names={step.plan.rejected}
            />
            {step.plan.rejectedProgress > 0 && (
              <p>{t(messages.historyLeftOut(step.plan.rejectedProgress))}</p>
            )}
            <p className="text-[12px] text-text-dim">{t(messages.about)}</p>
          </>
        )}

        {step.name === "done" && (
          <>
            <Alert tone="success">{t(messages.done)}</Alert>
            <ImportCounts
              created={step.report.created}
              updated={step.report.updated}
            />
            <ProblemList
              title={t(messages.notSaved)}
              names={step.report.failed}
            />
          </>
        )}
      </div>
    </Dialog>
  );
}
