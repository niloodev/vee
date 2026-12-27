"use client";

import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent } from "react";

import type { Message } from "@/shared/i18n";

import { messages } from "./KeyDialog.messages";
import type { KeyDialogProps } from "./KeyDialog.types";

export function useKeyDialog({ guide, onDone, onClose }: KeyDialogProps) {
  const [key, setKey] = useState("");
  const [isTesting, setIsTesting] = useState(false);
  const [error, setError] = useState<Message | null>(null);
  const [pageError, setPageError] = useState<Message | null>(null);
  const isOpen = useRef(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const keyIn = (text: string) => {
    const line = text.replace(/[\r\n]+/g, "").trim();
    return guide.pattern?.exec(line)?.[0] ?? line;
  };

  /** Closing in the middle of the test gives up on the key. */
  const test = async (value: string) => {
    const typed = keyIn(value);
    if (typed === "" || isTesting) return;
    setIsTesting(true);
    setError(null);
    const problem = await guide.check(typed);
    if (!isOpen.current) return;
    const result = problem ?? (await onDone(typed));
    if (!isOpen.current) return;
    if (!result) {
      onClose();
      return;
    }
    setError(result);
    setIsTesting(false);
    inputRef.current?.focus();
  };

  return {
    key,
    isTesting,
    error,
    pageError,
    inputRef,
    canTest: key.trim() !== "",
    change: (value: string) => {
      setKey(value);
      setError(null);
    },
    paste: (event: ClipboardEvent) => {
      event.preventDefault();
      if (isTesting) return;
      const pasted = keyIn(event.clipboardData.getData("text"));
      if (pasted.length > guide.maxLength) {
        setError(messages.tooLong);
        return;
      }
      setKey(pasted);
      void test(pasted);
    },
    submit: (event: FormEvent) => {
      event.preventDefault();
      void test(key);
    },
    openPage: async () => setPageError(await guide.openPage()),
  };
}
