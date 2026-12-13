"use client";

import { useRef } from "react";
import type { ChangeEvent } from "react";

import { useObjectUrl } from "@/shared/hooks";

/** Picks a file and keeps it as an object URL while it is being cropped. */
export function useImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { source, open, close } = useObjectUrl();

  const openPicker = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) open(file);
  };

  return {
    inputRef,
    source,
    openPicker,
    handleChange,
    closeCropper: close,
  };
}
