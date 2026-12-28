import type { ReactNode } from "react";
import { prerender } from "react-dom/static";

import { AppearanceProvider } from "./appearance";
import { Lost } from "./Lost";
import { Page } from "./Page";

export * from "./head";
export { LANGUAGE } from "./language";

const draw = async (page: ReactNode) =>
  new Response((await prerender(page)).prelude).text();

/** The page drawn at build time, so the HTML is never empty. */
export const render = () =>
  draw(
    <AppearanceProvider>
      <Page />
    </AppearanceProvider>,
  );
export const renderLost = () => draw(<Lost />);
