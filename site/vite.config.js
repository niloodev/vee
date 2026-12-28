import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** `npm run dev` has a single index.html: this answers /pt/ in Portuguese, as the build does. */
const devLanguage = {
  name: "dev-language",
  apply: "serve",
  transformIndexHtml: (html, { originalUrl = "" }) =>
    originalUrl.startsWith("/pt")
      ? html.replace('lang="en"', 'lang="pt-BR"')
      : html,
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), devLanguage],
  ssr: { noExternal: ["@niloodev/frog-ui"] },
  build: {
    modulePreload: false,
    assetsInlineLimit: 0,
    copyPublicDir: !isSsrBuild,
  },
}));
