import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import Link from "@/lib/link";
import { formatDate } from "@/lib/nav";
import type { ArticlePayload } from "@/lib/types";
import { Visual } from "@/components/Visual";
import { NewsCard } from "@/components/NewsCard";
import { ImageSlider } from "@/components/ImageSlider";
import { RichText } from "@/components/RichText";

export function ArticlePage({ data }: { data: ArticlePayload }) {
  const { article: a, related, report } = data;
  const hasBody = (a.body?.content ?? []).some((n: any) => n.content?.length || n.type === "image");
  const gallery = (a.gallery ?? []).filter((g) => g?.src).map((g) => ({ src: g!.src, alt: g!.alt }));

  return (
    <article>
      <header className="bg-forest-900 pb-16 pt-32 text-white md:pt-40">
        <div className="shell max-w-4xl">
          <Link href="/news" className="group inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> All news
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="eyebrow rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-maize-200">{a.category}</span>
            <time dateTime={a.date} className="tabular">{formatDate(a.date)}</time>
            {a.author && <span>· {a.author}</span>}
          </div>
          <h1 className="mt-5 font-display text-display-md font-medium">{a.title}</h1>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-white/75 md:text-xl">{a.excerpt}</p>
        </div>
      </header>
      <div className="bg-paper">
        {hasBody && a.image?.src && (
          <div className="shell max-w-5xl pt-12">
            <Visual label={a.image.alt} src={a.image.src} alt={a.image.alt} priority position={a.imagePosition || undefined} sizes="(min-width: 1024px) 1024px, 100vw" className="aspect-[16/9] rounded-[2rem]" />
          </div>
        )}
        <div className="shell max-w-3xl py-14 md:py-20">
          {(a.reviewNotes ?? []).length > 0 && (
            <div className="proto-note mb-10 rounded-2xl border border-dashed border-maize-600/40 bg-maize-100/60 p-5 text-sm text-maize-700">
              <p className="eyebrow mb-2">Review before publishing</p>
              <ul className="list-disc space-y-1 pl-5">{a.reviewNotes.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          )}
          <div className="flex flex-col gap-6 text-[18px] leading-[1.75] text-ink/85">
            {hasBody && <RichText doc={a.body} className="flex flex-col gap-6" />}
            {gallery.length > 0 && <div className="my-4"><ImageSlider images={gallery} /></div>}
            {report && (
              <Link href="/impact/annual-report" className="group my-4 flex items-center justify-between gap-6 rounded-3xl bg-forest p-6 text-white transition-colors hover:bg-forest-600 md:p-8">
                <span className="flex items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-maize"><FileText className="h-6 w-6" aria-hidden="true" /></span>
                  <span>
                    <span className="block font-display text-xl">{report.title}</span>
                    <span className="block text-sm text-white/70">View or download the full report</span>
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t border-line bg-white py-16 md:py-24">
          <div className="shell">
            <h2 id="related" className="mb-10 font-display text-display-sm font-medium text-forest-900">More news</h2>
            <div className="grid gap-10 md:grid-cols-3 md:gap-8">{related.map((r) => <NewsCard key={r.slug} a={r} />)}</div>
          </div>
        </section>
      )}
    </article>
  );
}
