"use client";

import { Button, DataTable, Dialog, EmptyState } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { ROWS_PER_PAGE } from "./ImportPreview.constants";
import { idOf, useImportPreview } from "./ImportPreview.hook";
import { messages } from "./ImportPreview.messages";
import type { ImportPreviewProps } from "./ImportPreview.types";

/** What a service has, for the person to choose before anything changes. */
export function ImportPreview(props: ImportPreviewProps) {
  const t = useText();
  const { onClose, finalFocus } = props;
  const {
    name,
    rows,
    columns,
    chosen,
    setChosen,
    primary,
    cancelLabel,
    newOnes,
    labels,
  } = useImportPreview(props);
  const isEmpty = rows.length === 0;

  return (
    <Dialog
      open
      size="lg"
      closeLabel={t(frogMessages.closeDialog)}
      onOpenChange={whenClosed(onClose)}
      finalFocus={finalFocus}
      title={t(messages.dialog(name))}
      footer={
        <div className="flex justify-end gap-2">
          {!isEmpty && (
            <Button variant="ghost" onClick={onClose}>
              {t(cancelLabel)}
            </Button>
          )}
          <Button
            variant="primary"
            icon={primary.icon && <Icon name={primary.icon} size={14} />}
            disabled={primary.isDisabled}
            onClick={primary.onClick}
          >
            {t(primary.label)}
          </Button>
        </div>
      }
    >
      {isEmpty ? (
        <EmptyState title={t(messages.nothing)}>{t(newOnes)}</EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-[12px] leading-relaxed text-text-dim">
            {t(messages.about)} {t(newOnes)} {t(messages.later)}
          </p>
          <DataTable
            caption={t(messages.caption)}
            hideCaption
            size="sm"
            pageSize={ROWS_PER_PAGE}
            maxHeight="22rem"
            selectable
            selected={chosen}
            onSelectedChange={setChosen}
            columns={columns}
            rows={rows}
            rowId={idOf}
            labels={labels}
          />
        </div>
      )}
    </Dialog>
  );
}
