"use client";

import { Button, GridBackground } from "@niloodev/frog-ui";

import { accountErrors } from "@/core/controllers/account";
import { RestoreDialog } from "@/modules/backups/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { LoadError } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { useAccountLoadError } from "./AccountLoadError.hook";
import { messages } from "./AccountLoadError.messages";
import type { AccountLoadErrorProps } from "./AccountLoadError.types";

export function AccountLoadError({ onRetry }: AccountLoadErrorProps) {
  const t = useText();
  const { isRestoring, openRestore, closeRestore } = useAccountLoadError();

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background p-8 font-mono">
      <GridBackground interactive fade />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-11"
      />

      <LoadError
        message={t(accountErrors.accountNotLoaded)}
        hint={t(messages.hint)}
        onRetry={onRetry}
        action={
          <Button
            variant="ghost"
            icon={<Icon name="undo" size={14} />}
            onClick={openRestore}
          >
            {t(messages.restore)}
          </Button>
        }
      />
      {isRestoring && <RestoreDialog onClose={closeRestore} />}
    </div>
  );
}
