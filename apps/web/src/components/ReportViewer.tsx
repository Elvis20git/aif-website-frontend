import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, Loader2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * In-page PDF reader (pdf.js 4.10.38, self-hosted under /pdfjs so the site has no third-party script dependency).
 * Pages render lazily as they scroll into view.
 */
const PDFJS = "/pdfjs/pdf.min.mjs";
const WORKER = "/pdfjs/pdf.worker.min.mjs";

let pdfjsPromise: Promise<any> | null = null;
/** Loads pdf.js (ES module) and runs its worker code on the main thread, which works under strict CSPs. */
function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const lib = await import(/* @vite-ignore */ PDFJS);
      await import(/* @vite-ignore */ WORKER);
      return lib;
    })();
  }
  return pdfjsPromise;
}

export const assetUrl = (p: string) => p;

export function ReportViewer({ open, onClose, src, title }: { open: boolean; onClose: () => void; src: string; title: string }) {
  return <AnimatePresence>{open && <Viewer onClose={onClose} src={src} title={title} />}</AnimatePresence>;
}

function Viewer({ onClose, src, title }: { onClose: () => void; src: string; title: string }) {
  const [doc, setDoc] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [current, setCurrent] = useState(1);
  const [zoom, setZoom] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    getPdfjs()
      .then((lib) => lib.getDocument({ url: assetUrl(src) }).promise)
      .then((d: any) => { if (!cancelled) { setDoc(d); setPageCount(d.numPages); } })
      .catch(() => !cancelled && setError("The report could not be opened here. Use Download instead."));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { cancelled = true; root.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [src, onClose]);

  const onPageVisible = useCallback((_: number) => {}, []);
  // Current page = the page whose top is closest above the middle of the viewport
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      const mid = el.getBoundingClientRect().top + el.clientHeight * 0.4;
      const pages = el.querySelectorAll<HTMLElement>("[data-page]");
      let cur = 1;
      pages.forEach((p) => { if (p.getBoundingClientRect().top <= mid) cur = Number(p.dataset.page); });
      setCurrent(cur);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [doc]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} reader`}
      className="fixed inset-0 z-[80] flex flex-col bg-forest-950/95 text-white backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
        <div className="min-w-0">
          <p className="truncate font-display text-lg">{title}</p>
          <p className="font-mono text-xs text-white/60 tabular" aria-live="polite">{pageCount ? `Page ${current} of ${pageCount}` : "Loading…"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Zoom out" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-white/10 sm:grid"><ZoomOut className="h-5 w-5" /></button>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))} aria-label="Zoom in" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-white/10 sm:grid"><ZoomIn className="h-5 w-5" /></button>
          <a href={assetUrl(src)} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-white/10 sm:grid"><ExternalLink className="h-5 w-5" /></a>
          <a href={`${assetUrl(src)}?download=1`} download className="inline-flex h-10 items-center gap-2 rounded-full bg-maize px-4 text-sm font-medium text-forest-950 hover:bg-maize-400"><Download className="h-4 w-4" /> <span className="hidden sm:inline">Download</span></a>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close report" className="ml-1 grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-5 w-5" /></button>
        </div>
      </div>

      <div ref={scroller} className="flex-1 overflow-auto overscroll-contain px-3 py-6 md:px-8">
        {error && <p className="mx-auto mt-20 max-w-md text-center text-white/80">{error}</p>}
        {!doc && !error && (
          <div className="mt-24 flex flex-col items-center gap-3 text-white/70"><Loader2 className="h-8 w-8 animate-spin" /> Opening report…</div>
        )}
        {doc && (
          <div className="mx-auto flex flex-col items-center gap-5" style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: zoom <= 1 ? 1100 : undefined }}>
            {Array.from({ length: pageCount }, (_, i) => (
              <PdfPage key={i} doc={doc} n={i + 1} root={scroller} onVisible={onPageVisible} zoom={zoom} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PdfPage({ doc, n, root, onVisible, zoom }: { doc: any; n: number; root: React.RefObject<HTMLDivElement>; onVisible: (n: number) => void; zoom: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(0.707);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let off = false;
    doc.getPage(n).then((p: any) => { if (!off) { const v = p.getViewport({ scale: 1 }); setRatio(v.width / v.height); } });
    return () => { off = true; };
  }, [doc, n]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); if (e.intersectionRatio > 0.4) onVisible(n); } },
      { root: root.current, rootMargin: "600px 0px", threshold: [0, 0.4] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [n, root, onVisible]);

  useEffect(() => {
    if (!shown || !canvas.current || !wrap.current) return;
    let task: any; let off = false;
    doc.getPage(n).then((p: any) => {
      if (off || !canvas.current || !wrap.current) return;
      const w = wrap.current.clientWidth;
      const base = p.getViewport({ scale: 1 });
      const scale = (w / base.width) * Math.min(window.devicePixelRatio || 1, 2);
      const vp = p.getViewport({ scale });
      const c = canvas.current;
      c.width = vp.width; c.height = vp.height;
      task = p.render({ canvasContext: c.getContext("2d"), viewport: vp });
    });
    return () => { off = true; task?.cancel?.(); };
  }, [shown, doc, n, zoom]);

  return (
    <div ref={wrap} data-page={n} className="relative w-full overflow-hidden rounded-md bg-white shadow-menu" style={{ aspectRatio: String(ratio), maxWidth: ratio < 1 ? Math.round(780 * zoom) : undefined }}>
      <canvas ref={canvas} className="block h-full w-full" aria-label={`Page ${n}`} />
    </div>
  );
}
