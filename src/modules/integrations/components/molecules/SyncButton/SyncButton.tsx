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

/** Always in sight once a service is connected: updates everything, or takes the person to what needs them. */
export function SyncButton() {
  const t = useText();
  const { isShown, isBusy, call, tone, hint, openSettings, syncAll } =
    useSyncButton();

  if (!isShown) return null;

  if (call)
    return (
      <Button
        variant="ghost"
        size="sm"
        icon={<StatusDot tone={tone} aria-hidden />}
        onClick={openSettings}
      >
        {t(call)}
      </Button>
    );

  return (
    <Tooltip content={t(hint)} side="bottom">
      <IconButton
        variant="ghost"
        size="sm"
        label={t(hint)}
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
  );
}
