import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { flushSync } from "react-dom";

import type { Domain } from "./Demo";
import { say } from "./language";
import { isStill, onSystemMotion, systemIsStill } from "./site";

export const PHOSPHORS = [
  "green",
  "azure",
  "amber",
  "cyan",
  "magenta",
] as const;
export type Phosphor = (typeof PHOSPHORS)[number];
export const NAMES: Record<Phosphor, string> = {
  green: say("green", "verde"),
  azure: say("azure", "azul"),
  amber: say("amber", "âmbar"),
  cyan: say("cyan", "ciano"),
  magenta: "magenta",
};

interface Look {
  domain: Domain;
  colors: Record<Domain, Phosphor>;
  scanlines: boolean;
  still: boolean;
  terminal: boolean;
}
interface Appearance extends Look {
  accent: Phosphor;
  setDomain: (domain: Domain) => void;
  paint: (color: Phosphor) => void;
  nextPhosphor: () => void;
  change: (
    next: Partial<Pick<Look, "scanlines" | "still" | "terminal">>,
  ) => void;
}
const Context = createContext<Appearance | null>(null);
const ignore = () => undefined;

/** The page changes color like a tube being drawn again, from top to bottom. */
function sweep(change: () => void) {
  if (isStill() || !document.startViewTransition) return change();
  const transition = document.startViewTransition(() => {
    flushSync(change);
  });
  transition.ready.catch(ignore);
  transition.finished.catch(ignore);
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<Look>(() => ({
    domain: "media",
    colors: { media: "green", games: "azure" },
    scanlines: true,
    still: systemIsStill(),
    terminal: false,
  }));
  const accent = look.colors[look.domain];
  useLayoutEffect(() => {
    document.documentElement.dataset.accent = accent;
    document.documentElement.dataset.motion = look.still ? "still" : "live";
  }, [accent, look.still]);
  useEffect(
    () =>
      onSystemMotion(() =>
        setLook((now) => ({ ...now, still: systemIsStill() })),
      ),
    [],
  );

  const value = useMemo<Appearance>(() => {
    const paint = (color: Phosphor) =>
      sweep(() =>
        setLook((now) => ({
          ...now,
          colors: { ...now.colors, [now.domain]: color },
        })),
      );
    return {
      ...look,
      accent,
      paint,
      setDomain: (domain) =>
        sweep(() => setLook((now) => ({ ...now, domain }))),
      nextPhosphor: () =>
        paint(PHOSPHORS[(PHOSPHORS.indexOf(accent) + 1) % PHOSPHORS.length]),
      change: (next) => setLook((now) => ({ ...now, ...next })),
    };
  }, [look, accent]);
  return <Context value={value}>{children}</Context>;
}
export function useAppearance() {
  const value = useContext(Context);
  if (!value) throw new Error("useAppearance needs an AppearanceProvider");
  return value;
}
