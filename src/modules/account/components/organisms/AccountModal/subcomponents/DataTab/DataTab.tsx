import { countOf, ITEM_NOUN } from "@/modules/library/library.utils";
import { Button, Icon } from "@/shared/components/atoms";

import { SectionLabel } from "../SectionLabel";
import { useDataTab } from "./DataTab.hook";
import type { DataTabProps } from "./DataTab.types";

export function DataTab({
  itemCount,
  onExport,
  onImport,
  onClear,
  onReplay,
}: DataTabProps) {
  const { inputRef, openPicker, handleChange, storage } = useDataTab(onImport);

  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>Library file</SectionLabel>

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="upload" size={18} className="rotate-180 text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">Export library</div>
          <div className="text-[11px] text-text-dim">
            {countOf(itemCount, ITEM_NOUN)} and the watch history, as JSON
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="upload" size={14} className="rotate-180" />}
          onClick={onExport}
        >
          Export
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="upload" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">Import library</div>
          <div className="text-[11px] text-text-dim">
            Merge a .json export into your library
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="upload" size={14} />}
          onClick={openPicker}
        >
          Import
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
          <div className="text-[13px] text-text-strong">Clear library</div>
          <div className="text-[11px] text-text-dim">
            Delete every title and game, keep the profile
          </div>
        </div>
        <Button
          variant="danger"
          size="sm"
          icon={<Icon name="trash" size={14} />}
          onClick={onClear}
          disabled={itemCount === 0}
        >
          Clear
        </Button>
      </div>

      <SectionLabel>Storage location</SectionLabel>
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="folder" size={18} className="text-text-dim" />
        <div className="min-w-0 flex-1">
          {storage ? (
            <>
              <code className="block break-all font-mono text-[12px] text-text-body">
                {storage.database}
              </code>
              <div className="mt-1 text-[11px] text-text-dim">
                The last 3 automatic backups are in the{" "}
                <span className="text-text-body">backups</span> folder next to
                it
              </div>
            </>
          ) : (
            <div className="text-[12px] text-text-dim">
              The library folder is not available right now
            </div>
          )}
        </div>
      </div>

      <SectionLabel>First-run setup</SectionLabel>
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <Icon name="refresh" size={18} className="text-text-dim" />
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            Replay welcome setup
          </div>
          <div className="text-[11px] text-text-dim">
            Run the first-time configuration wizard again
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="refresh" size={14} />}
          onClick={onReplay}
        >
          Replay
        </Button>
      </div>

      <p className="text-[11.5px] leading-relaxed text-text-dim">
        Your library stays on this device. Cover search sends only the title you
        search for.
      </p>
    </div>
  );
}
