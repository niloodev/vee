"use client";

import { useEffect, useRef } from "react";

/** Goes back to the top when what is shown changes, like a new page or tab. */
export function useDashboardView(scrollKey: string) {
  const scrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [scrollKey]);

  return { scrollRef };
}
