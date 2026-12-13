"use client";

import {
  Alert,
  Button,
  CodeBlock,
  CopyField,
  Heading,
  Switch,
} from "@niloodev/frog-ui";

import { MCP_URL } from "@/modules/mcp/mcp.constants";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./McpTab.messages";
import { useMcpTab } from "./McpTab.hook";
import type { McpTabProps } from "./McpTab.types";

export function McpTab({ draft, onToggle, onRegen }: McpTabProps) {
  const t = useText();
  const { mcp, isSaved, clientConfig } = useMcpTab({ draft });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised p-4">
        <span
          className={`flex ${draft.mcpEnabled ? "text-accent-text" : "text-text-dim"}`}
        >
          <Icon name="terminal" size={21} />
        </span>
        <Switch
          className="flex-1"
          side="end"
          label={t(messages.enable)}
          description={t(messages.about)}
          checked={draft.mcpEnabled}
          onCheckedChange={onToggle}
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
          <Heading level={3} size="sm">
            {t(messages.connection)}
          </Heading>
          <CopyField
            label={t(messages.url)}
            value={MCP_URL}
            copyLabel={t(frogMessages.copy)}
            copiedLabel={t(frogMessages.copied)}
            failedLabel={t(frogMessages.copyFailed)}
          />
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <CopyField
                label={t(messages.key)}
                value={draft.mcpKey}
                copyLabel={t(frogMessages.copy)}
                copiedLabel={t(frogMessages.copied)}
                failedLabel={t(frogMessages.copyFailed)}
              />
            </div>
            <Button
              variant="ghost"
              size="md"
              icon={<Icon name="refresh" size={14} />}
              onClick={onRegen}
            >
              {t(messages.newKey)}
            </Button>
          </div>

          <Heading level={3} size="sm">
            {t(messages.quickStart)}
          </Heading>
          <p className="text-[12px] leading-relaxed text-text-dim">
            {t(messages.share)}
          </p>
          <CodeBlock
            language="json"
            code={clientConfig}
            copyLabel={t(messages.copy)}
            copiedLabel={t(frogMessages.copied)}
            failedLabel={t(frogMessages.copyFailed)}
          />
        </>
      )}
    </div>
  );
}
