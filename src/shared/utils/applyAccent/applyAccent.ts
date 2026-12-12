import type { DomainId } from "@/shared/types";
import { textOn } from "@/shared/utils/contrast";

/** Sets the accent of a domain in the whole app, and the text color over it. An empty color goes back to the default. */
export const applyAccent = (domain: DomainId, color: string) => {
  const root = document.documentElement.style;
  if (color) {
    root.setProperty(`--vee-${domain}`, color);
    root.setProperty(`--vee-${domain}-on`, textOn(color));
  } else {
    root.removeProperty(`--vee-${domain}`);
    root.removeProperty(`--vee-${domain}-on`);
  }
};
