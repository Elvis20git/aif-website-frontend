import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

// Builds a single self-contained HTML file of the admin portal with an offline, read-only data layer.
const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: r("./demo"),
  base: "./",
  plugins: [react(), viteSingleFile()],
  resolve: {
    alias: [
      { find: /^@\/lib\/api$/, replacement: r("./demo/api.demo.ts") },
      { find: "@aif/shared", replacement: r("../../packages/shared") },
      { find: "@", replacement: r("./src") },
    ],
  },
  css: { postcss: r(".") },
  build: { outDir: r("./demo-dist"), emptyOutDir: true, target: "es2020", chunkSizeWarningLimit: 10000 },
});
