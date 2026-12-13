import { Button, Heading } from "@niloodev/frog-ui";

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
    <div className="flex flex-col gap-4">
      <Heading level={3} size="sm">
        {t(messages.file)}
      </Heading>

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="upload" size={18} className="rotate-180 text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.exportTitle)}
          </div>
          <div className="text-[11px] text-text-dim">
            {t(messages.exportHint(countOf(itemCount, ITEM_NOUN)))}
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="upload" size={14} className="rotate-180" />}
          onClick={onExport}
        >
          {t(messages.export)}
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="upload" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.importTitle)}
          </div>
          <div className="text-[11px] text-text-dim">
            {t(messages.importHint)}
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="upload" size={14} />}
          onClick={openPicker}
        >
          {t(messages.import)}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleChange}
          className="hidden"
        />
      </div>

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="trash" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.clearTitle)}
          </div>
          <div className="text-[11px] text-text-dim">
            {t(messages.clearHint)}
          </div>
        </div>
        <Button
          variant="danger"
          size="sm"
          icon={<Icon name="trash" size={14} />}
          onClick={onClear}
          disabled={itemCount === 0}
        >
          {t(messages.clear)}
        </Button>
      </div>

      <Heading level={3} size="sm">
        {t(messages.storage)}
      </Heading>
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="folder" size={18} className="text-text-dim" />
        <div className="min-w-0 flex-1">
          {storage ? (
            <>
              <code className="block break-all font-mono text-[12px] text-text-body">
                {storage.database}
              </code>
              <div className="mt-1 text-[11px] text-text-dim">
                {t(messages.backups)}
              </div>
            </>
          ) : (
            <div className="text-[12px] text-text-dim">
              {t(messages.noStorage)}
            </div>
          )}
        </div>
      </div>

      <Heading level={3} size="sm">
        {t(messages.setup)}
      </Heading>
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="refresh" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.replayTitle)}
          </div>
          <div className="text-[11px] text-text-dim">
            {t(messages.replayHint)}
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="refresh" size={14} />}
          onClick={onReplay}
        >
          {t(messages.replay)}
        </Button>
      </div>

      <p className="text-[11.5px] leading-relaxed text-text-dim">
        {t(messages.privacy)}
      </p>
    </div>
  );
}
