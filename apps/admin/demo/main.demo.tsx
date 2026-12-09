import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "../src/App";
import "../src/index.css";

const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });

function Banner() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[95] flex flex-wrap items-center justify-center gap-x-2 bg-maize px-4 py-2 text-center text-sm font-medium text-forest-950 shadow-menu">
      Offline preview of the AIF admin portal. It shows the real interface and website content, but nothing you change is saved.
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={qc}>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <App />
          <Banner />
        </HashRouter>
      </MotionConfig>
    </QueryClientProvider>
  </StrictMode>
);
