import { accountErrors } from "@/core/controllers/account";
import { Alert, Button, Icon } from "@/shared/components/atoms";
import { GridBackground } from "@/shared/components/molecules";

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

      <div className="relative z-[1] flex w-[500px] max-w-[90vw] flex-col gap-5 rounded-lg border border-border-default bg-surface-card p-7">
        <Alert tone="danger">{accountErrors.accountNotLoaded}</Alert>
        <p className="text-[13px] leading-relaxed text-text-body">
          Your profile and library were not changed. Close other copies of Vee
          and try again.
        </p>
        <Button
          variant="primary"
          icon={<Icon name="refresh" size={14} />}
          onClick={onRetry}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
