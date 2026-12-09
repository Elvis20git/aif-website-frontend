import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Loader2, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------------- Buttons ---------------- */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "gold";
const btn: Record<BtnVariant, string> = {
  primary: "bg-forest text-white hover:bg-forest-600 disabled:bg-forest/50",
  secondary: "bg-white text-forest-900 ring-1 ring-line hover:ring-forest/40 disabled:text-sage/60",
  ghost: "text-forest-900 hover:bg-forest/5",
  danger: "bg-white text-[#a63d1e] ring-1 ring-[#a63d1e]/30 hover:bg-[#a63d1e] hover:text-white",
  gold: "bg-maize text-forest-950 hover:bg-maize-400",
};
export function Button({ variant = "secondary", loading, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={cn("inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed", btn[variant], className)}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/* ---------------- Status badges ---------------- */

const tones = {
  green: "bg-forest-50 text-forest ring-forest/15",
  gold: "bg-maize-100 text-maize-700 ring-maize-600/20",
  grey: "bg-mist text-sage ring-line",
  red: "bg-[#fbe9e4] text-[#a63d1e] ring-[#a63d1e]/20",
  blue: "bg-[#e6eef8] text-[#1f4f86] ring-[#1f4f86]/15",
};
export function Badge({ tone = "grey", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1", tones[tone], className)}>{children}</span>;
}

export function StatusBadges({ pub, wf, scheduled }: { pub: string; wf: string; scheduled?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {pub === "published" && !scheduled && <Badge tone="green">Published</Badge>}
      {pub === "published" && scheduled && <Badge tone="blue">Scheduled</Badge>}
      {pub === "unpublished" && <Badge tone="grey">Offline</Badge>}
      {pub === "draft" && wf === "clean" && <Badge tone="gold">Draft</Badge>}
      {pub === "archived" && <Badge tone="grey">Archived</Badge>}
      {wf === "draft" && <Badge tone="gold">{pub === "published" || pub === "unpublished" ? "Unpublished changes" : "Draft"}</Badge>}
      {wf === "in_review" && <Badge tone="blue">Awaiting approval</Badge>}
      {wf === "rejected" && <Badge tone="red">Changes requested</Badge>}
    </span>
  );
}

/* ---------------- Toasts ---------------- */

type Toast = { id: number; kind: "ok" | "error"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, kind, text }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), kind === "error" ? 8000 : 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite" role="status">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 20 }} className={cn("pointer-events-auto flex items-start gap-3 rounded-2xl p-4 text-sm shadow-menu ring-1", t.kind === "ok" ? "bg-white text-forest-900 ring-forest/10" : "bg-[#fff6f3] text-[#7a2c15] ring-[#a63d1e]/20")}>
              {t.kind === "ok" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#a63d1e]" />}
              <span className="flex-1">{t.text}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setItems((x) => x.filter((y) => y.id !== t.id))} className="opacity-50 hover:opacity-100"><X className="h-4 w-4" /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Runs an API call, shows success/error as a toast, and returns { ok, data, errors }. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const exec = useCallback(async <T,>(key: string, fn: () => Promise<T>, okMessage?: string): Promise<{ ok: boolean; data?: T; errors?: Record<string, string>; status?: number }> => {
    setBusy(key);
    try {
      const data = await fn();
      if (okMessage) toast("ok", okMessage);
      return { ok: true, data };
    } catch (e: any) {
      toast("error", e?.message || "Something went wrong. Please try again.");
      return { ok: false, errors: e?.errors ?? {}, status: e?.status };
    } finally {
      setBusy(null);
    }
  }, [toast]);
  return { exec, busy };
}

/* ---------------- Modal & confirm ---------------- */

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("[data-autofocus], input, textarea, select, button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="presentation">
          <motion.div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn("relative flex max-h-[90svh] w-full flex-col overflow-hidden rounded-3xl bg-white shadow-menu", wide ? "max-w-5xl" : "max-w-lg")}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <h2 className="font-display text-xl text-forest-900">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper"><X className="h-5 w-5" /></button>
            </div>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-paper/60 px-6 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

type ConfirmOpts = { title: string; body: ReactNode; confirm: string; danger?: boolean; input?: { label: string; required?: boolean } };
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<{ ok: boolean; text: string }>>(async () => ({ ok: false, text: "" }));
export const useConfirm = () => useContext(ConfirmCtx);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: { ok: boolean; text: string }) => void }) | null>(null);
  const [text, setText] = useState("");
  const ask = useCallback((o: ConfirmOpts) => new Promise<{ ok: boolean; text: string }>((resolve) => { setText(""); setState({ ...o, resolve }); }), []);
  const close = (ok: boolean) => { state?.resolve({ ok, text }); setState(null); };
  return (
    <ConfirmCtx.Provider value={ask}>
      {children}
      <Modal
        open={!!state}
        onClose={() => close(false)}
        title={state?.title ?? ""}
        footer={
          <>
            <Button onClick={() => close(false)}>Cancel</Button>
            <Button variant={state?.danger ? "danger" : "primary"} disabled={!!state?.input?.required && !text.trim()} onClick={() => close(true)} data-autofocus>
              {state?.danger && <AlertTriangle className="h-4 w-4" />}{state?.confirm}
            </Button>
          </>
        }
      >
        <div className="text-[15px] text-ink/80">{state?.body}</div>
        {state?.input && (
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-medium text-forest-900">{state.input.label}</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded-xl bg-white px-3 py-2 ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-forest" />
          </label>
        )}
      </Modal>
    </ConfirmCtx.Provider>
  );
}

/* ---------------- Layout bits ---------------- */

export function PageTitle({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-medium text-forest-900 md:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-sage">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("min-w-0 rounded-3xl bg-white p-6 ring-1 ring-line", className)}>{children}</div>;
}
export { inputCls, fmtDateTime } from "@/lib/api";
