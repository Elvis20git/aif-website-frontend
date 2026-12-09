import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The admin portal is served by Django under /admin/. In development, `npm run dev` proxies the API.
export default defineConfig({
  base: "/admin/",
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "@aif/shared": fileURLToPath(new URL("../../packages/shared", import.meta.url)) } },
  build: {
    rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom", "@tanstack/react-query"], motion: ["framer-motion"] } } }, outDir: "dist", target: "es2020" },
  server: { port: 5174, proxy: { "^/(api|media|files|preview)": "http://127.0.0.1:8000" } },
});
