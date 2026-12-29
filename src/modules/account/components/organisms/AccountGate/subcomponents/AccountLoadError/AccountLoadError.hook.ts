"use client";

import { useState } from "react";

export function useAccountLoadError() {
  const [isRestoring, setIsRestoring] = useState(false);

  return {
    isRestoring,
    openRestore: () => setIsRestoring(true),
    closeRestore: () => setIsRestoring(false),
  };
}
