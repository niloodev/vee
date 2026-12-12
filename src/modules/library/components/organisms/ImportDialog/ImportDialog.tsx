"use client";

import { Alert, Button, Icon } from "@/shared/components/atoms";
import { Dialog } from "@/shared/components/molecules";

import { useImportDialog } from "./ImportDialog.hook";
import type { ImportDialogProps } from "./ImportDialog.types";
import { ImportCounts, ProblemList } from "./subcomponents";

export function ImportDialog(props: ImportDialogProps) {
  const { file } = props;
  const { step, start, isBusy, canStart, close } = useImportDialog(props);
  const isOver = step.name === "done" || step.name === "failed";

  return (
    <Dialog
      open
      onClose={close}
      title="import-library.sh"
      width={480}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant={isOver ? "primary" : "ghost"}
            onClick={close}
            disabled={isBusy}
          >
            {isOver ? "Close" : "Cancel"}
          </Button>
          {!isOver && (
            <Button
              variant="primary"
              icon={<Icon name="upload" size={14} />}
              onClick={start}
              disabled={!canStart}
            >
              {isBusy ? "Importing…" : "Import"}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-5 text-[13px] leading-relaxed text-text-body">
        <p className="truncate text-text-strong" title={file.name}>
          {file.name}
        </p>

        {step.name === "reading" && <p role="status">Reading the file…</p>}
        {step.name === "failed" && <Alert tone="danger">{step.error}</Alert>}

        {(step.name === "ready" || step.name === "importing") && (
          <>
            {step.name === "ready" && !canStart && (
              <Alert tone="warning">
                There is nothing to import in this file
              </Alert>
            )}
            <ImportCounts
              created={step.plan.created.length}
              updated={step.plan.updated.length}
            />
            <ProblemList
              title="Will be left out, because the data is not valid"
              names={step.plan.rejected}
            />
            {step.plan.rejectedProgress > 0 && (
              <p>
                Entries of the watch history that are not valid and will be left
                out: {step.plan.rejectedProgress}
              </p>
            )}
            <p className="text-[12px] text-text-dim">
              Items that already exist are replaced by the ones in the file.
              Everything else stays. Your library is backed up first.
            </p>
          </>
        )}

        {step.name === "done" && (
          <>
            <Alert tone="success">Import finished</Alert>
            <ImportCounts
              created={step.report.created}
              updated={step.report.updated}
            />
            <ProblemList
              title="Could not be saved"
              names={step.report.failed}
            />
          </>
        )}
      </div>
    </Dialog>
  );
}
