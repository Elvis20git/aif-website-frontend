import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { basename, queryClient } from "@/lib/data";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
root.textContent = ""; // remove the server-rendered plain-HTML fallback (crawlers / no-JS)
createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={basename || undefined}>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);
