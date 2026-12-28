import "@niloodev/frog-ui/styles.css";
import "@niloodev/frog-ui/fonts.css";
import "./frame.css";
import "./page.css";

import { createRoot } from "react-dom/client";

import { AppearanceProvider } from "./appearance";
import { Page } from "./Page";

createRoot(document.getElementById("root")!).render(
  <AppearanceProvider>
    <Page />
  </AppearanceProvider>,
);
