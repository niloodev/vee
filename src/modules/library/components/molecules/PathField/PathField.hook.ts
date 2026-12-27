"use client";

import { useState } from "react";

import { browseProgram } from "@/modules/library/services";
import type { Message } from "@/shared/i18n";

import type { PathFieldProps } from "./PathField.types";

export function usePathField(onPickProgram: PathFieldProps["onPickProgram"]) {
  const [error, setError] = useState<Message>();

  const browse = async () => {
    const result = await browseProgram();
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(undefined);
    if (result.payload) onPickProgram(result.payload);
  };

  return { error, browse };
}
