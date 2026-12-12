"use client";

import { useState } from "react";

import { pickFile } from "@/core/controllers/launcher";

import type { PathFieldProps } from "./PathField.types";

export function usePathField({
  kind,
  onChange,
}: Pick<PathFieldProps, "kind" | "onChange">) {
  const [error, setError] = useState<string>();

  const browse = async () => {
    const result = await pickFile(kind);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(undefined);
    if (result.payload) onChange(result.payload);
  };

  return { error, browse };
}
