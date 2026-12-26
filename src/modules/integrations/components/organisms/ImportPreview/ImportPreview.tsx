"use client";

import { Button, DataTable, Dialog, EmptyState } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { idOf, useImportPreview } from "./ImportPreview.hook";
import { messages } from "./ImportPreview.messages";
import type { ImportPreviewProps } from "./ImportPreview.types";

/** What a service has, for the person to choose before anything changes. */
export function ImportPreview(props: ImportPreviewProps) {
  const t = useText();
  const { onClose } = props;
  const { name, rows, columns, chosen, setChosen, start, labels } =
    useImportPreview(props);

  return (
    <Dialog
      open
      size="lg"
      closeLabel={t(frogMessages.closeDialog)}
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog(name))}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t(messages.cancel)}
          </Button>
          <Button
            variant="primary"
            icon={<Icon name="download" size={14} />}
            onClick={start}
          >
            {t(messages.import(chosen.length))}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-[12px] leading-relaxed text-text-dim">
          {t(messages.about)} {t(messages.later)}
        </p>
        <DataTable
          caption={t(messages.caption)}
          hideCaption
          size="sm"
          virtual
          maxHeight="22rem"
          selectable
          selected={chosen}
          onSelectedChange={setChosen}
          columns={columns}
          rows={rows}
          rowId={idOf}
          labels={labels}
          empty={<EmptyState title={t(messages.nothing)} />}
        />
      </div>
    </Dialog>
  );
}
