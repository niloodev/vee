import { Alert, Button, Icon } from "@/shared/components/atoms";
import { Dialog } from "@/shared/components/molecules";

import type { LaunchDialogProps } from "./LaunchDialog.types";

export function LaunchDialog({
  prompt,
  onConfirm,
  onClose,
}: LaunchDialogProps) {
  const { game, command, error } = prompt;

  return (
    <Dialog
      open
      onClose={onClose}
      title="launch-game.sh"
      width={520}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant={error ? "primary" : "ghost"} onClick={onClose}>
            {error ? "Close" : "Cancel"}
          </Button>
          {!error && (
            <Button
              variant="primary"
              icon={<Icon name="play" size={14} />}
              onClick={onConfirm}
            >
              Trust and launch
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-5 text-[13px] leading-relaxed text-text-body">
        {error ? (
          <Alert tone="danger">{error}</Alert>
        ) : (
          <>
            <p>
              <strong className="text-text-strong">{game.title}</strong> will
              run this program on your computer. Continue only if you recognize
              it. Vee will not ask again unless it changes.
            </p>
            <code className="max-h-[160px] overflow-y-auto break-all rounded-sm border border-border-default bg-surface-well p-3 text-[12px] text-text-strong">
              {command}
            </code>
          </>
        )}
      </div>
    </Dialog>
  );
}
