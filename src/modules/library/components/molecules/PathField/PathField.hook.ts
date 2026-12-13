"use client";

import { useState } from "react";

import { pickPath } from "@/modules/library/services";
import type { Message } from "@/shared/i18n";

import type { PathFieldProps } from "./PathField.types";

export function usePathField({
  kind,
  onChange,
}: Pick<PathFieldProps, "kind" | "onChange">) {
  const [error, setError] = useState<Message>();

  const browse = async () => {
    const result = await pickPath(kind);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(undefined);
    if (result.payload) onChange(result.payload);
  };

  return { error, browse };
}
