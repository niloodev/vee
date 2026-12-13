import { GridBackground } from "@niloodev/frog-ui";

import { accountErrors } from "@/core/controllers/account";
import { LoadError } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./AccountLoadError.messages";
import type { AccountLoadErrorProps } from "./AccountLoadError.types";

export function AccountLoadError({ onRetry }: AccountLoadErrorProps) {
  const t = useText();

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background p-8 font-mono">
      <GridBackground interactive fade />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-[38px]"
      />

      <LoadError
        message={t(accountErrors.accountNotLoaded)}
        hint={t(messages.hint)}
        onRetry={onRetry}
      />
    </div>
  );
}
