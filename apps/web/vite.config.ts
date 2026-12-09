import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Dev: `npm run dev` proxies API, media and server-rendered routes to Django on :8000.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom", "@tanstack/react-query"], motion: ["framer-motion"] } } }, outDir: "dist", assetsDir: "assets", sourcemap: false, target: "es2020" },
  server: {
    port: 5173,
    proxy: { "^/(api|media|files|sitemap.xml|robots.txt|preview)": "http://127.0.0.1:8000" },
  },
});
