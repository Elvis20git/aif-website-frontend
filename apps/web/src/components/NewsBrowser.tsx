import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { ArticleCard as Article } from "@/lib/types";
import { NewsCard } from "./NewsCard";
import { cn } from "@/lib/cn";

const PAGE = 6;

export function NewsBrowser({ articles }: { articles: Article[] }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(articles.map((a) => a.category)))], [articles]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  const filtered = articles.filter(
    (a) => (cat === "All" || a.category === cat) && (!q.trim() || (a.title + " " + a.excerpt).toLowerCase().includes(q.trim().toLowerCase()))
  );
  const visible = filtered.slice(0, shown);

  return (
    <div>
      <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by category" className="-mx-1 overflow-x-auto pb-1">
          <div className="flex w-max gap-2 px-1">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => { setCat(c); setShown(PAGE); }}
                className={cn("rounded-full px-4 py-2 text-sm transition-all duration-300", cat === c ? "bg-forest text-white" : "bg-white text-forest ring-1 ring-line hover:ring-forest/30")}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search news</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" aria-hidden="true" />
          <input
            id="news-search"
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setShown(PAGE); }}
            placeholder="Search articles"
            className="w-full rounded-full bg-white py-2.5 pl-11 pr-10 text-[15px] ring-1 ring-line transition-shadow placeholder:text-sage/70 focus:outline-none focus:ring-2 focus:ring-forest"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full hover:bg-paper">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      </div>

      <p className="sr-only" aria-live="polite">{filtered.length} articles found</p>

      {visible.length === 0 ? (
        <p className="rounded-3xl bg-white p-10 text-center text-sage ring-1 ring-line">No articles match. Try another word or category.</p>
      ) : (
        <motion.ul layout className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((a) => (
              <motion.li key={a.slug} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                <NewsCard a={a} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {shown < filtered.length && (
        <div className="mt-16 flex justify-center">
          <button type="button" onClick={() => setShown((s) => s + PAGE)} className="rounded-full px-7 py-3.5 font-medium text-forest ring-1 ring-forest/25 transition-colors hover:bg-forest hover:text-white">
            Load more articles ({filtered.length - shown} more)
          </button>
        </div>
      )}
    </div>
  );
}
