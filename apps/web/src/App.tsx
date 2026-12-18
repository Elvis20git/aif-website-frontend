import { MotionConfig } from "framer-motion";
import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "@/lib/router";
import { isPreview, SiteProvider, useResolve, useSiteQuery } from "@/lib/data";
import type { Seo } from "@/lib/types";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NotesToggle } from "@/components/NotesToggle";
import { RouteProgress } from "@/components/RouteProgress";
import { Sections } from "@/sections/registry";
import { ArticlePage } from "@/pages/ArticlePage";
import { NotFound } from "@/pages/NotFound";

function applySeo(seo: Seo | undefined, fallbackTitle: string) {
  document.title = seo?.title || fallbackTitle;
  const set = (sel: string, attr: string, val?: string | null) => {
    const el = document.head.querySelector(sel);
    if (el && val != null) el.setAttribute(attr, val);
  };
  set('meta[name="description"]', "content", seo?.description);
  set('link[rel="canonical"]', "href", seo?.canonical);
  set('meta[property="og:title"]', "content", seo?.title);
  set('meta[property="og:description"]', "content", seo?.description);
  set('meta[property="og:url"]', "content", seo?.canonical);
}

function Route() {
  const path = usePathname();
  const q = useResolve(path);
  const r = q.data;

  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);
  useEffect(() => {
    if (!r) return;
    applySeo(r.kind === "page" ? r.data.page.seo : r.kind === "article" ? r.data.seo : undefined, "Page not found · Africa Improved Foods");
  }, [r]);

  if (!r) {
    if (q.isError) {
      return (
        <section className="flex min-h-[70vh] items-center bg-forest-900 pt-24 text-white">
          <div className="shell">
            <p className="eyebrow text-maize-200">Connection problem</p>
            <h1 className="mt-4 max-w-[18ch] font-display text-display-md font-medium">This page couldn't load.</h1>
            <button type="button" onClick={() => q.refetch()} className="mt-10 rounded-full bg-maize px-6 py-3.5 font-medium text-forest-950">Try again</button>
          </div>
        </section>
      );
    }
    // First load only — no previous data at all. Dark band keeps the header legible.
    return <div className="min-h-[70vh] bg-forest-900" aria-busy="true" />;
  }

  return (
    <>
      <RouteProgress active={q.isPlaceholderData} />
      <div key={path} aria-busy={q.isPlaceholderData || undefined}>
        {r.kind === "page" && <Sections sections={r.data.page.sections} collections={r.data.collections} />}
        {r.kind === "article" && <ArticlePage data={r.data} />}
        {r.kind === "notfound" && <NotFound />}
      </div>
    </>
  );
}

export default function App() {
  const { data: site } = useSiteQuery();
  const notes = !!site?.settings.showValidationNotes;
  useEffect(() => {
    document.documentElement.classList.toggle("hide-notes", !notes);
  }, [notes]);
  if (!site) return <div className="min-h-screen bg-forest-900" aria-busy="true" />;
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider site={site}>
        <div>
          <a href="#main" className="sr-only z-[60] rounded-full bg-maize px-4 py-2 text-forest-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          {isPreview && (
            <div className="fixed inset-x-0 bottom-0 z-[90] flex flex-wrap items-center justify-center gap-3 bg-maize px-4 py-2.5 text-sm font-medium text-forest-950 shadow-menu" style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom, 0px))" }}>
              Preview: this is how the page will look once published. Visitors don't see these changes yet.
            </div>
          )}
          <Header />
          <main id="main"><Route /></main>
          <Footer site={site.settings} nav={site.navigation} />
          {notes && <NotesToggle />}
        </div>
      </SiteProvider>
    </MotionConfig>
  );
}
