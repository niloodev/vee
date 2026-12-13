"use client";

import { useState } from "react";

import { browseProgram, browseRom } from "@/modules/library/services";
import type { Message } from "@/shared/i18n";

import type { PathFieldProps } from "./PathField.types";

export function usePathField({
  kind,
  onChange,
  onPickProgram = ({ program }) => onChange(program),
}: Pick<PathFieldProps, "kind" | "onChange" | "onPickProgram">) {
  const [error, setError] = useState<Message>();

  const browse = async () => {
    const result =
      kind === "program" ? await browseProgram() : await browseRom();
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(undefined);
    if (typeof result.payload === "string") onChange(result.payload);
    else if (result.payload) onPickProgram(result.payload);
  };

  return { error, browse };
}
