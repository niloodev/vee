"use client";

import { useDomainScope } from "./DomainScope.hook";
import type { DomainScopeProps } from "./DomainScope.types";

/** Lights everything inside with the accent of the active domain, dialogs included. */
export function DomainScope({ children }: DomainScopeProps) {
  const { domain } = useDomainScope();

  return (
    <div data-domain={domain} data-accent="custom" className="contents">
      {children}
    </div>
  );
}
