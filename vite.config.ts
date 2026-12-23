import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * GitHub Pages has no server routes, so a hard refresh on a page such as /reports finds no file and shows its 404 page.
 * Pages serves 404.html for any missing path, so the build keeps a copy of index.html under that name:
 * the app loads and the router opens the page named in the address.
 */
function spaFallback(): Plugin {
  let outDir = "dist";
  return {
    name: "spa-404-fallback",
    apply: "build",
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
    closeBundle() {
      const index = resolve(outDir, "index.html");
      if (existsSync(index)) copyFileSync(index, resolve(outDir, "404.html"));
    },
  };
}

export default defineConfig({
  plugins: [react(), spaFallback()],
});
