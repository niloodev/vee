"use client";

import { useEffect, useState } from "react";

/** Gives the focus back to what had it when the component appeared, once it goes away. A dialog that is taken off the page, instead of closed, does not do it by itself. */
export function useReturnFocus() {
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );

  useEffect(
    () => () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    },
    [opener],
  );
}
