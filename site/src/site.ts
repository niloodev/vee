import { say } from "./language";

export const REPO = "https://github.com/niloodev/vee";
export const VERSION = "1.6.0";
/** Day of the last change in what the page says, for search engines. */
export const UPDATED = "2026-12-28";
export const INSTALLER = `${REPO}/releases/download/v${VERSION}/Vee_${VERSION}_x64-setup.exe`;
export const HASH =
  "fb5bdd1fb25d01f7ed57c8e6cd0091ac2ba921b4688de7e4873ebb0f7985eaed";
/** Of the installer. */
export const SIZE = "7 MB";
export const NEW_TAB = say("(opens in a new tab)", "(abre em outra aba)");

/** The name of each part of the page in its address. */
export const PLACES = {
  start: say("start", "inicio"),
  night: say("night", "noite"),
  app: "app",
  details: say("details", "detalhes"),
  download: say("download", "baixar"),
  questions: say("questions", "perguntas"),
};

/** False while the page is drawn at build time. */
export const IS_BROWSER = typeof document !== "undefined";
const REDUCED = IS_BROWSER
  ? matchMedia("(prefers-reduced-motion: reduce)")
  : undefined;
export const systemIsStill = () => REDUCED?.matches ?? false;
export const onSystemMotion = (listener: () => void) => {
  REDUCED?.addEventListener("change", listener);
  return () => REDUCED?.removeEventListener("change", listener);
};
export const isStill = () =>
  document.documentElement.dataset.motion === "still";
export const isTouch = () =>
  IS_BROWSER && matchMedia("(pointer: coarse)").matches;

/** The decimal mark of the language of the page. */
export const decimal = (value: number) =>
  value.toFixed(1).replace(".", say(".", ","));

/** Goes to a part of the page and takes the focus along. Only short trips glide: a long one would run through every scene of the night. */
export function goTo(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const isNear =
    Math.abs(section.getBoundingClientRect().top) < innerHeight * 1.5;
  section.scrollIntoView({
    behavior: isNear && !isStill() ? "smooth" : "instant",
  });
  const heading = section.querySelector<HTMLElement>("h1, h2");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}
