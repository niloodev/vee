import { Button, Switch } from "@niloodev/frog-ui";

import { activityLabel } from "@/modules/integrations/integrations.utils";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "../../ServiceCard.messages";
import type { SyncPanelProps } from "./SyncPanel.types";

/** The everyday of a connected service. */
export function SyncPanel({
  integration: { autoSync, lastSyncAt },
  activity,
  onAutoSync,
  onChoose,
  onSync,
  onDisconnect,
}: SyncPanelProps) {
  const t = useText();
  const news = activityLabel(activity);
  const lastSync = lastSyncAt ? messages.updated(lastSyncAt) : messages.never;

  return (
    <>
      <Switch
        side="end"
        label={t(messages.auto)}
        description={t(messages.autoHint)}
        checked={autoSync}
        onCheckedChange={onAutoSync}
      />
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 text-[12px] text-text-dim">
          {t(news ?? lastSync)}
        </p>
        <Button variant="ghost" size="sm" onClick={onDisconnect}>
          {t(messages.disconnect)}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onChoose}
          loading={activity.status === "reading"}
        >
          {t(messages.choose)}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="refresh" size={14} />}
          onClick={onSync}
          loading={activity.status === "syncing"}
        >
          {t(messages.update)}
        </Button>
      </div>
    </>
  );
}
