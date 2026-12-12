import { accountErrors } from "@/core/controllers/account";
import { GridBackground, LoadError } from "@/shared/components/molecules";

import type { AccountLoadErrorProps } from "./AccountLoadError.types";

export function AccountLoadError({ onRetry }: AccountLoadErrorProps) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background p-8 font-mono">
      <GridBackground />

      <div
        data-tauri-drag-region
        aria-hidden
        className="absolute inset-x-0 top-0 z-[10] h-[38px]"
      />

      <LoadError
        message={accountErrors.accountNotLoaded}
        hint="Your profile and library were not changed. Check the free disk space, close other copies of Vee and try again."
        onRetry={onRetry}
      />
    </div>
  );
}
