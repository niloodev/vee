"use client";

import { Alert, Button, Switch } from "@niloodev/frog-ui";

import { updateMessages } from "@/modules/updates/updates.messages";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./AboutTab.messages";
import { useAboutTab } from "./AboutTab.hook";
import type { AccountTabProps } from "../../AccountModal.types";

export function AboutTab({ draft, setField }: AccountTabProps) {
  const t = useText();
  const {
    name,
    status,
    error,
    canUpdate,
    hasUpdate,
    isChecking,
    check,
    openDialog,
    openReleases,
  } = useAboutTab();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="info" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">{t(name)}</div>
          <div role="status" className="text-[11px] text-text-dim">
            {t(status)}
          </div>
        </div>
        {canUpdate && (
          <Button
            variant="secondary"
            size="sm"
            icon={hasUpdate ? undefined : <Icon name="refresh" size={14} />}
            onClick={hasUpdate ? openDialog : check}
            loading={isChecking}
          >
            {t(hasUpdate ? updateMessages.seeNews : messages.checkNow)}
          </Button>
        )}
      </div>

      {error && <Alert tone="danger">{t(error)}</Alert>}

      {canUpdate && (
        <div className="rounded-md border border-border-default bg-surface-raised p-4">
          <Switch
            side="end"
            label={t(messages.auto)}
            description={t(messages.autoHint)}
            checked={draft.checkUpdates}
            onCheckedChange={(checked) => setField("checkUpdates", checked)}
          />
        </div>
      )}

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="externalLink" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.releases)}
          </div>
          <div className="text-[11px] text-text-dim">
            {t(messages.releasesHint)}
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={openReleases}>
          {t(updateMessages.openReleases)}
        </Button>
      </div>
    </div>
  );
}
