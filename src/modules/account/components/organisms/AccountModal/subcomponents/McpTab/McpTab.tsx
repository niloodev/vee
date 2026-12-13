"use client";

import { MCP_URL } from "@/modules/mcp/mcp.constants";
import { Alert, Button, Icon, Switch } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./McpTab.messages";
import { SectionLabel } from "../SectionLabel";
import { useMcpTab } from "./McpTab.hook";
import type { McpTabProps } from "./McpTab.types";
import { CopyField } from "./subcomponents";

export function McpTab({ draft, onToggle, onRegen, onCopy }: McpTabProps) {
  const t = useText();
  const { mcp, isSaved, clientConfig } = useMcpTab({ draft });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <span
          className={`flex ${draft.mcpEnabled ? "text-accent" : "text-text-dim"}`}
        >
          <Icon name="terminal" size={21} />
        </span>
        <div className="flex-1">
          <div className="text-[13px] text-text-strong">
            {t(messages.enable)}
          </div>
          <div className="text-[11px] leading-relaxed text-text-dim">
            {t(messages.about)}
          </div>
        </div>
        <Switch
          checked={draft.mcpEnabled}
          onChange={onToggle}
          label={t(messages.enable)}
        />
      </div>

      {!isSaved && <Alert tone="info">{t(messages.unsaved)}</Alert>}
      {isSaved && mcp.status === "running" && (
        <Alert tone="success">{t(messages.running)}</Alert>
      )}
      {isSaved && mcp.status === "error" && (
        <Alert tone="danger">{t(mcp.error)}</Alert>
      )}

      {draft.mcpEnabled && (
        <>
          <SectionLabel>{t(messages.connection)}</SectionLabel>
          <CopyField label={t(messages.url)} value={MCP_URL} onCopy={onCopy} />
          <CopyField
            label={t(messages.key)}
            value={draft.mcpKey}
            onCopy={onCopy}
            action={
              <Button
                variant="ghost"
                size="sm"
                icon={<Icon name="refresh" size={14} />}
                onClick={onRegen}
              >
                {t(messages.newKey)}
              </Button>
            }
          />

          <SectionLabel>{t(messages.quickStart)}</SectionLabel>
          <p className="text-[12px] leading-relaxed text-text-dim">
            {t(messages.share)}
          </p>
          <pre className="overflow-x-auto rounded-sm border border-border-strong bg-surface-well p-3 font-mono text-[11.5px] leading-relaxed text-text-body">
            {clientConfig}
          </pre>
          <div>
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name="note" size={14} />}
              onClick={() => onCopy(clientConfig)}
            >
              {t(messages.copy)}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
