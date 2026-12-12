"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";

import { MAX_TAGS, VISIBLE_SUGGESTIONS } from "./TagInput.constants";
import type { TagInputProps } from "./TagInput.types";

const isSame = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function useTagInput({
  tags,
  onChange,
  suggestions = [],
}: Pick<TagInputProps, "tags" | "onChange" | "suggestions">) {
  const [draft, setDraft] = useState("");

  const add = (text: string) => {
    const tag = text.replace(/^[\s#]+/, "").trim();
    setDraft("");
    if (!tag || tags.length >= MAX_TAGS) return;
    if (!tags.some((current) => isSame(current, tag))) onChange([...tags, tag]);
  };

  const remove = (tag: string) =>
    onChange(tags.filter((current) => current !== tag));

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      remove(tags[tags.length - 1]);
    }
  };

  return {
    draft,
    setDraft,
    add,
    remove,
    confirmDraft: () => add(draft),
    handleKeyDown,
    available: suggestions
      .filter((tag) => !tags.some((current) => isSame(current, tag)))
      .slice(0, VISIBLE_SUGGESTIONS),
  };
}
