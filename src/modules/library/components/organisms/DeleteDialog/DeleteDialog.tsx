import { AlertDialog } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { messages } from "./DeleteDialog.messages";
import type { DeleteDialogProps } from "./DeleteDialog.types";

export function DeleteDialog({ title, onConfirm, onClose }: DeleteDialogProps) {
  const t = useText();

  return (
    <AlertDialog
      open
      tone="danger"
      title={t(messages.dialog)}
      cancelLabel={t(frogMessages.cancel)}
      confirmLabel={t(messages.delete)}
      onConfirm={onConfirm}
      onOpenChange={whenClosed(onClose)}
    >
      {t(messages.delete)} <strong className="text-text-strong">{title}</strong>
      ? {t(messages.warning)}
    </AlertDialog>
  );
}
