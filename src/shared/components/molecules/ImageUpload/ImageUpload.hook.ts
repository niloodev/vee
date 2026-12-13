"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

/** Picks a file and keeps it as an object URL while it is being cropped. */
export function useImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source);
  }, [source]);

  const openPicker = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) setSource(URL.createObjectURL(file));
  };

  return {
    inputRef,
    source,
    openPicker,
    handleChange,
    closeCropper: () => setSource(null),
  };
}
