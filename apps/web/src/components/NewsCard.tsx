import Link from "@/lib/link";
import { ArrowUpRight } from "lucide-react";
import type { ArticleCard as Article } from "@/lib/types";
import { formatDate } from "@/lib/nav";
import { Visual, type Tone } from "./Visual";
import { cn } from "@/lib/cn";

const toneFor: Record<Article["category"], Tone> = { Reports: "forest", Visits: "sage", People: "earth", Products: "maize", Community: "deep" };

export function NewsCard({ a, className, large = false }: { a: Article; className?: string; large?: boolean }) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Visual label={a.image?.alt || a.title} src={a.image?.src} alt={a.image?.alt} position={a.imagePosition || undefined} tone={toneFor[a.category]} sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"} className={cn("rounded-2xl", large ? "aspect-[16/10]" : "aspect-[4/3]")} />
      <div className="mt-5 flex items-center gap-3 text-sm text-sage">
        <span className="eyebrow rounded-full bg-forest-50 px-2.5 py-1 text-[10px] text-forest">{a.category}</span>
        <time dateTime={a.date} className="tabular">{formatDate(a.date)}</time>
      </div>
      <h3 className={cn("mt-3 font-display font-medium leading-tight text-forest-900", large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl")}>
        <Link href={`/news/${a.slug}`} className="after:absolute after:inset-0 after:content-['']">
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1px]">{a.title}</span>
        </Link>
      </h3>
      {large && <p className="mt-3 max-w-prose text-sage">{a.excerpt}</p>}
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest">
        Read article <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </article>
  );
}
