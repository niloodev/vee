"use client";

import { Textarea } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./InlineNotes.messages";
import { useInlineNotes } from "./InlineNotes.hook";
import type { InlineNotesProps } from "./InlineNotes.types";

export function InlineNotes(props: InlineNotesProps) {
  const t = useText();
  const { draft, setDraft, hasChanges, save, handleKeyDown } =
    useInlineNotes(props);

  return (
    <section className="mt-5 flex flex-col gap-2 rounded-md border border-border-default bg-surface-card p-[22px]">
      <Textarea
        label={t(messages.notes)}
        rows={4}
        maxLength={10000}
        placeholder={t(messages.empty)}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
      <span className="min-h-[16px] text-[11px] text-text-dim">
        {hasChanges && t(messages.hint)}
      </span>
    </section>
  );
}
