import { Button, Card, Heading } from "@niloodev/frog-ui";

import { BackupsPanel } from "@/modules/backups/components/organisms";
import { countOf, ITEM_NOUN } from "@/modules/library/library.utils";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./DataTab.messages";
import { useDataTab } from "./DataTab.hook";
import type { DataTabProps } from "./DataTab.types";

export function DataTab({
  itemCount,
  onExport,
  onImport,
  onClear,
  onReplay,
}: DataTabProps) {
  const t = useText();
  const { inputRef, openPicker, handleChange, storage } = useDataTab(onImport);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <Heading level={3} size="sm">
          {t(messages.backupsTitle)}
        </Heading>
        <BackupsPanel />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={3} size="sm">
          {t(messages.file)}
        </Heading>
        <Card
          title={t(messages.exportTitle)}
          titleLevel={4}
          icon={<Icon name="download" size={18} />}
          description={t(messages.exportHint(countOf(itemCount, ITEM_NOUN)))}
          action={
            <Button variant="secondary" size="sm" onClick={onExport}>
              {t(messages.export)}
            </Button>
          }
        />
        <Card
          title={t(messages.importTitle)}
          titleLevel={4}
          icon={<Icon name="upload" size={18} />}
          description={t(messages.importHint)}
          action={
            <Button variant="secondary" size="sm" onClick={openPicker}>
              {t(messages.import)}
            </Button>
          }
        />
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleChange}
          className="hidden"
        />
        <Card
          title={t(messages.clearTitle)}
          titleLevel={4}
          icon={<Icon name="trash" size={18} />}
          description={t(messages.clearHint)}
          action={
            <Button
              variant="danger"
              size="sm"
              onClick={onClear}
              disabled={itemCount === 0}
            >
              {t(messages.clear)}
            </Button>
          }
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={3} size="sm">
          {t(messages.thisComputer)}
        </Heading>
        <Card
          title={t(messages.storage)}
          titleLevel={4}
          icon={<Icon name="folder" size={18} />}
          description={t(storage ? messages.backups : messages.noStorage)}
        >
          {storage && (
            <code className="block break-all font-mono text-[12px] text-text-body">
              {storage.database}
            </code>
          )}
        </Card>
        <Card
          title={t(messages.replayTitle)}
          titleLevel={4}
          icon={<Icon name="refresh" size={18} />}
          description={t(messages.replayHint)}
          action={
            <Button variant="secondary" size="sm" onClick={onReplay}>
              {t(messages.replay)}
            </Button>
          }
        />
      </section>

      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.privacy)}
      </p>
    </div>
  );
}
