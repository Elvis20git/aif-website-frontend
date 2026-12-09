import Image from "@/lib/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
export type Leader = { slug: string; name: string; title: string; photo: string; photoAlt?: string; intro?: string; bio: string[] };

const ease = [0.22, 1, 0.36, 1] as const;

/** Executive cards; selecting one opens the full biography in a side panel (bottom sheet on phones). */
export function LeadershipGrid({ leaders }: { leaders: Leader[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const lastIdx = useRef<number | null>(null);

  const close = useCallback(() => {
    setOpenIdx(null);
    const i = lastIdx.current;
    if (i !== null) setTimeout(() => triggers.current[i]?.focus(), 50);
  }, []);

  return (
    <>
      <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {leaders.map((l, i) => (
          <motion.li
            key={l.slug}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease, delay: i * 0.08 }}
          >
            <button
              ref={(el) => { triggers.current[i] = el; }}
              type="button"
              onClick={() => { lastIdx.current = i; setOpenIdx(i); }}
              aria-haspopup="dialog"
              aria-label={`${l.name}, ${l.title}. Read biography`}
              className="group block w-full text-left"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-mist">
                <Image
                  src={l.photo}
                  alt={l.photoAlt || `Portrait of ${l.name}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover object-top transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
                <span className="absolute bottom-5 left-5 inline-flex translate-y-3 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-forest-900 opacity-0 shadow-lift transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <Plus className="h-4 w-4" aria-hidden="true" /> Read biography
                </span>
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-medium text-forest-900">{l.name}</h3>
                  <p className="mt-1 text-sage">{l.title}</p>
                </div>
                <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full ring-1 ring-line transition-all duration-500 group-hover:rotate-90 group-hover:bg-forest group-hover:text-white group-hover:ring-forest" aria-hidden="true">
                  <Plus className="h-4 w-4" />
                </span>
              </div>
            </button>
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {openIdx !== null && (
          <BioPanel
            key="panel"
            leaders={leaders}
            index={openIdx}
            onIndex={(i) => { lastIdx.current = i; setOpenIdx(i); }}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function BioPanel({ leaders, index, onIndex, onClose }: { leaders: Leader[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const l = leaders[index];
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Side panel from the right on tablet/desktop, bottom sheet on phones
  const [desktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches);
  const prev = (index - 1 + leaders.length) % leaders.length;
  const next = (index + 1) % leaders.length;

  useEffect(() => {
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => { root.style.overflow = prevOverflow; };
  }, []);

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key === "ArrowRight" && leaders.length > 1) onIndex(next);
      if (e.key === "ArrowLeft" && leaders.length > 1) onIndex(prev);
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onIndex, next, prev, leaders.length]);

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <motion.div
        className="absolute inset-0 bg-forest-950/55 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bio-name"
        className="absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col overflow-hidden rounded-t-[2rem] bg-paper shadow-menu md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(600px,92vw)] md:rounded-l-[2rem] md:rounded-tr-none"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        initial={desktop ? { x: "100%", y: 0 } : { x: 0, y: "100%" }}
        animate={{ x: 0, y: 0 }}
        exit={desktop ? { x: "100%" } : { y: "100%" }}
        transition={{ duration: 0.55, ease }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 md:px-8">
          <p className="eyebrow text-sage"><span className="hidden sm:inline">Executive Team · </span><span className="tabular">{index + 1} / {leaders.length}</span></p>
          <div className="flex items-center gap-2">
            {leaders.length > 1 && (
              <>
                <button type="button" onClick={() => onIndex(prev)} aria-label={`Previous: ${leaders[prev].name}`} className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-white">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => onIndex(next)} aria-label={`Next: ${leaders[next].name}`} className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-white">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
            <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close biography" className="ml-1 grid h-10 w-10 place-items-center rounded-full bg-forest text-white transition-colors hover:bg-forest-600">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={l.slug}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
              className="px-6 pb-12 pt-8 md:px-10"
            >
              <div className="grid items-end gap-6 sm:grid-cols-[13rem_1fr] md:grid-cols-[15rem_1fr]">
                <div className="relative aspect-[4/5] w-full max-w-[15rem] overflow-hidden rounded-3xl bg-mist">
                  <Image src={l.photo} alt={l.photoAlt || `Portrait of ${l.name}`} fill sizes="240px" className="object-cover object-top" />
                </div>
                <div>
                  <h2 id="bio-name" className="font-display text-4xl font-medium leading-tight text-forest-900">{l.name}</h2>
                  <p className="mt-2 text-lg text-sage">{l.title}</p>
                  {l.intro && <p className="mt-4 text-[17px] leading-relaxed text-forest-900">{l.intro}</p>}
                  <span className="mt-5 block h-[3px] w-12 rounded-full bg-maize" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-10 flex max-w-prose flex-col gap-5 text-[17px] leading-relaxed text-ink/85">
                {l.bio.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
