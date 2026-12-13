"use client";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./TagInput.messages";
import { MAX_TAG_LENGTH } from "./TagInput.constants";
import { useTagInput } from "./TagInput.hook";
import type { TagInputProps } from "./TagInput.types";

export function TagInput({
  label,
  tags,
  onChange,
  placeholder,
  suggestions,
}: TagInputProps) {
  const t = useText();
  const {
    draft,
    setDraft,
    add,
    remove,
    confirmDraft,
    handleKeyDown,
    available,
  } = useTagInput({ tags, onChange, suggestions });

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-col gap-2 font-mono"
    >
      <span className="text-[11px] uppercase tracking-[0.14em] text-text-dim">
        {label}
      </span>
      <div className="flex min-h-[40px] flex-wrap items-center gap-[7px] rounded-sm border border-border-default bg-surface-well px-2.5 py-1.5 focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--vee-accent-glow)]">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-accent-dim bg-accent-deep pl-2.5 pr-0.5 text-[12px] text-accent"
          >
            <span className="truncate">#{tag}</span>
            <button
              type="button"
              aria-label={t(messages.remove(tag))}
              onClick={() => remove(tag)}
              className="grid h-6 w-6 cursor-pointer place-items-center"
            >
              <Icon name="x" size={12} />
            </button>
          </span>
        ))}
        <input
          aria-label={t(messages.addTo(label))}
          value={draft}
          maxLength={MAX_TAG_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={confirmDraft}
          placeholder={tags.length === 0 ? placeholder : undefined}
          className="min-w-[120px] flex-1 bg-transparent py-1 text-[13px] text-text-strong outline-none placeholder:text-text-faint"
        />
      </div>
      {available.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-text-faint">
            {t(messages.suggested)}
          </span>
          {available.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => add(tag)}
              className="cursor-pointer rounded-full border border-dashed border-border-strong px-2.5 py-0.5 text-[11px] text-text-dim transition-colors hover:border-accent hover:text-accent"
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
