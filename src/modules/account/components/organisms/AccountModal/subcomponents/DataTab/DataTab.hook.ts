"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import type { StorageInfo } from "@/core/models/backup";
import { readStorage } from "@/modules/library/services";

export function useDataTab(onImport: (file: File) => void) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [storage, setStorage] = useState<StorageInfo | null>(null);

  useEffect(() => {
    readStorage().then((result) => {
      if (!("error" in result)) setStorage(result.payload);
    });
  }, []);

  const openPicker = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onImport(file);
    event.target.value = "";
  };

  return { storage, inputRef, openPicker, handleChange };
}
