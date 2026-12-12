"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { readImage } from "@/shared/utils";

import type { ImageUploadProps } from "./ImageUpload.types";

export function useImageUpload({
  limits,
  onUpload,
}: Pick<ImageUploadProps, "limits" | "onUpload">) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const image = await readImage(file, limits);
      setFailed(false);
      onUpload(image);
    } catch {
      setFailed(true);
    }
  };

  return { inputRef, failed, openPicker, handleChange };
}
