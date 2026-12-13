"use client";

import { useState } from "react";

import type { DetailPosterProps } from "./DetailPoster.types";

export function useDetailPoster({
  onPatch,
}: Pick<DetailPosterProps, "onPatch">) {
  const [isPicking, setIsPicking] = useState(false);

  return {
    isPicking,
    openPicker: () => setIsPicking(true),
    closePicker: () => setIsPicking(false),
    setCover: (cover: string) => onPatch({ cover }),
  };
}
