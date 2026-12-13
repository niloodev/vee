import { Button } from "@/shared/components/atoms";
import { Dialog } from "@/shared/components/molecules/Dialog";
import { useText } from "@/shared/i18n";

import { messages } from "./ConfirmDialog.messages";
import type { ConfirmDialogProps } from "./ConfirmDialog.types";

export function ConfirmDialog({
  open,
  title,
  label,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const t = useText();

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      label={label}
      width={420}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel ?? t(messages.cancel)}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="break-words p-5 text-[13px] leading-relaxed text-text-body">
        {children}
      </div>
    </Dialog>
  );
}
