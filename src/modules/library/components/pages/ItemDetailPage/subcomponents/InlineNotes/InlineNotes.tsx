"use client";

import { Textarea } from "@/shared/components/atoms";

import { useInlineNotes } from "./InlineNotes.hook";
import type { InlineNotesProps } from "./InlineNotes.types";

export function InlineNotes(props: InlineNotesProps) {
  const { draft, setDraft, hasChanges, save, handleKeyDown } =
    useInlineNotes(props);

  return (
    <section className="mt-5 flex flex-col gap-2 rounded-md border border-border-default bg-surface-card p-[22px]">
      <Textarea
        label="Notes"
        rows={4}
        maxLength={10000}
        placeholder="No notes yet. Write what you think about it."
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
      <span className="min-h-[16px] text-[11px] text-text-dim">
        {hasChanges && "Saves when you leave the field. Esc discards."}
      </span>
    </section>
  );
}
