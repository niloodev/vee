"use client";

import { useEffect, useState } from "react";

/** Keeps a file as an object URL, and frees it when it is replaced, closed or left behind. */
export function useObjectUrl() {
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source);
  }, [source]);

  return {
    source,
    open: (file: Blob) => setSource(URL.createObjectURL(file)),
    close: () => setSource(null),
  };
}
