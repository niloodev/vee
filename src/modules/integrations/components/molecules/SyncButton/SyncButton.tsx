"use client";

import {
  Button,
  IconButton,
  Spinner,
  StatusDot,
  Tooltip,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { useSyncButton } from "./SyncButton.hook";
import { messages } from "./SyncButton.messages";

/** Always in sight once a service is connected: updates everything, and shows what needs the person. */
export function SyncButton() {
  const t = useText();
  const { call, canSync, isBusy, hint, syncAll } = useSyncButton();

  return (
    <>
      {call && (
        <Button
          variant="ghost"
          size="sm"
          icon={<StatusDot tone={call.tone} aria-hidden />}
          onClick={call.onClick}
        >
          {t(call.label)}
        </Button>
      )}
      {canSync && (
        <Tooltip content={t(hint)} side="bottom">
          <IconButton
            variant="ghost"
            size="sm"
            label={t(messages.update)}
            aria-busy={isBusy}
            icon={
              isBusy ? (
                <Spinner label={null} size="sm" />
              ) : (
                <Icon name="refresh" size={14} />
              )
            }
            onClick={syncAll}
          />
        </Tooltip>
      )}
    </>
  );
}
