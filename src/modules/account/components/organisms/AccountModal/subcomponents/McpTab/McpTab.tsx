"use client";

import { MCP_URL } from "@/modules/mcp/mcp.constants";
import { Alert, Button, Icon, Switch } from "@/shared/components/atoms";

import { SectionLabel } from "../SectionLabel";
import { useMcpTab } from "./McpTab.hook";
import type { McpTabProps } from "./McpTab.types";
import { CopyField } from "./subcomponents";

export function McpTab({ draft, onToggle, onRegen, onCopy }: McpTabProps) {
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
          <div className="text-[13px] text-text-strong">Enable MCP server</div>
          <div className="text-[11px] leading-relaxed text-text-dim">
            Lets AI clients on this machine read, add and update your library
            while Vee is open. They cannot delete items or change how games are
            launched.
          </div>
        </div>
        <Switch
          checked={draft.mcpEnabled}
          onChange={onToggle}
          label="Enable MCP server"
        />
      </div>

      {!isSaved && <Alert tone="info">Save to apply this change</Alert>}
      {isSaved && mcp.status === "running" && (
        <Alert tone="success">The server is running</Alert>
      )}
      {isSaved && mcp.status === "error" && (
        <Alert tone="danger">{mcp.error}</Alert>
      )}

      {draft.mcpEnabled && (
        <>
          <SectionLabel>Connection</SectionLabel>
          <CopyField label="Server URL" value={MCP_URL} onCopy={onCopy} />
          <CopyField
            label="Access key · sent as a Bearer token"
            value={draft.mcpKey}
            onCopy={onCopy}
            action={
              <Button
                variant="ghost"
                size="sm"
                icon={<Icon name="refresh" size={14} />}
                onClick={onRegen}
              >
                New key
              </Button>
            }
          />

          <SectionLabel>Quick start</SectionLabel>
          <p className="text-[12px] leading-relaxed text-text-dim">
            Add this to the settings of your MCP client. Whoever has the key can
            change your library, so do not share it.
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
              Copy configuration
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
