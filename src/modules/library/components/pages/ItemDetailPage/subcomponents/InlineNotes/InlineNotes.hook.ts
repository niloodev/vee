"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";

import type { InlineNotesProps } from "./InlineNotes.types";

export function useInlineNotes({ notes, onSave }: InlineNotesProps) {
  const [draft, setDraft] = useState(notes);
  const [shown, setShown] = useState(notes);

  if (notes !== shown) {
    setShown(notes);
    setDraft(notes);
  }

  const save = () => {
    const next = draft.trim();
    if (next !== notes) onSave(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") setDraft(notes);
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) save();
  };

  return { draft, setDraft, hasChanges: draft !== notes, save, handleKeyDown };
}
