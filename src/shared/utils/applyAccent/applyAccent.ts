import type { DomainId } from "@/shared/types";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Sets the accent of a domain in the whole app. Anything but a #rrggbb color goes back to the default. */
export const applyAccent = (domain: DomainId, color: string) => {
  const root = document.documentElement.style;
  if (HEX_COLOR.test(color)) {
    root.setProperty(`--vee-${domain}`, color);
  } else {
    root.removeProperty(`--vee-${domain}`);
  }
};
