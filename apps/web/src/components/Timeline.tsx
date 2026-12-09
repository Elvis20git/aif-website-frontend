import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Pending } from "./Pending";
import { cn } from "@/lib/cn";

type Milestone = { year: string; title: string; body: string; pending: boolean };

/**
 * Accessible text timeline (replaces the image-only milestone slider).
 * A sticky year display tracks the milestone in view; year buttons jump to any milestone.
 */
export function Timeline({ items }: { items: Milestone[] }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const jump = (i: number) => {
    const el = refs.current[i];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
      {/* Sticky year + jump list */}
      <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="relative hidden h-[11rem] overflow-hidden lg:block" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={items[active].year}
              initial={{ y: "60%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 font-display text-[10.5rem] font-semibold leading-none tracking-[-0.06em] text-forest tabular"
            >
              {items[active].year}
            </motion.span>
          </AnimatePresence>
        </div>
        <nav aria-label="Jump to year" className="-mx-1 overflow-x-auto pb-1 lg:mt-8">
          <ul className="flex w-max gap-2 px-1 lg:w-auto lg:flex-wrap">
            {items.map((m, i) => (
              <li key={m.year + m.title}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={i === active ? "step" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 font-mono text-sm tabular transition-all duration-300",
                    i === active ? "bg-forest text-white shadow-lift" : "bg-white text-forest ring-1 ring-line hover:ring-forest/30"
                  )}
                >
                  {m.year}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Milestones */}
      <ol ref={listRef} className="relative pl-10 md:pl-14">
        <div className="absolute bottom-2 left-[11px] top-2 w-px bg-line md:left-[15px]" aria-hidden="true" />
        <motion.div style={{ scaleY: progress }} className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-maize md:left-[15px]" aria-hidden="true" />
        {items.map((m, i) => (
          <li key={m.year + m.title} ref={(el) => { refs.current[i] = el; }} data-index={i} className="relative pb-16 last:pb-0 md:pb-24">
            <span
              className={cn(
                "absolute -left-10 top-1 grid h-6 w-6 place-items-center rounded-full border-2 bg-paper transition-colors duration-500 md:-left-14 md:h-8 md:w-8",
                i <= active ? "border-maize" : "border-line"
              )}
              aria-hidden="true"
            >
              <span className={cn("h-2 w-2 rounded-full transition-all duration-500 md:h-2.5 md:w-2.5", i <= active ? "scale-100 bg-maize" : "scale-50 bg-line")} />
            </span>
            <p className="font-mono text-sm text-sage tabular">{m.year}</p>
            <h3 tabIndex={-1} className={cn("mt-2 font-display text-3xl font-medium transition-colors duration-500 focus:outline-none md:text-4xl", i === active ? "text-forest-900" : "text-forest-900/45")}>
              {m.title}
            </h3>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-sage">{m.body}</p>
            {m.pending && <Pending className="mt-4" source="Dates and figures taken from the content audit" />}
          </li>
        ))}
      </ol>
    </div>
  );
}
