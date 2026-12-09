import Image from "@/lib/image";
import { BookOpen, Download } from "lucide-react";
import { useState } from "react";
import { ReportViewer, assetUrl } from "./ReportViewer";
import { TiltCard } from "./TiltCard";
import { Reveal } from "./Reveal";

type Report = { slug: string; title: string; theme: string; type: string; period: string; pages: number | null; sizeMB: number | null; pdf: string; cover: string; coverAlt?: string; chapters: string[]; description?: string };

export function ReportFeature({ r }: { r: Report }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
      <Reveal>
        <TiltCard max={6} className="mx-auto w-full max-w-[26rem]">
          <button type="button" onClick={() => setOpen(true)} className="group relative block w-full" aria-label={`View ${r.title}`}>
            <div className="relative aspect-[1/1.414] overflow-hidden rounded-xl bg-forest shadow-[0_40px_80px_-30px_rgba(5,23,15,0.55),0_2px_6px_rgba(5,23,15,0.12)]">
              <Image src={r.cover} alt={r.coverAlt || `Cover of the ${r.title}`} fill sizes="(min-width: 1024px) 420px, 80vw" className="object-cover" priority />
              <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 to-transparent" aria-hidden="true" />
              <div className="absolute inset-0 grid place-items-center bg-forest-950/0 transition-colors duration-500 group-hover:bg-forest-950/35">
                <span className="inline-flex translate-y-2 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-forest-900 opacity-0 shadow-lift transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <BookOpen className="h-4 w-4" aria-hidden="true" /> View report
                </span>
              </div>
            </div>
          </button>
        </TiltCard>
      </Reveal>

      <Reveal delay={0.1}>
        <p className="eyebrow text-sage">{r.type} report · Latest</p>
        <h2 className="mt-3 font-display text-display-sm font-medium text-forest-900">{r.title}</h2>
        {r.theme && <p className="mt-3 font-display text-xl text-forest-900/70">{r.theme}</p>}
        {r.description && <p className="mt-4 max-w-prose text-sage">{r.description}</p>}
        <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-3">
          {[
            ["Reporting period", r.period.split(" · ")[0], r.period.split(" · ")[1]],
            ["Format", "PDF", r.pages ? `${r.pages} pages` : ""],
            ["File size", r.sizeMB ? `${r.sizeMB} MB` : "—", ""],
          ].map(([k, v, s]) => (
            <div key={k} className="bg-paper p-5">
              <dt className="eyebrow text-sage">{k}</dt>
              <dd className="mt-2 font-display text-lg text-forest-900">{v}</dd>
              <dd className="text-sm text-sage">{s}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 font-medium text-white transition-colors hover:bg-forest-600">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> View Report
          </button>
          <a href={`${r.pdf}?download=1`} download className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-medium text-forest ring-1 ring-forest/25 transition-colors hover:bg-forest/5">
            <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
          </a>
        </div>

        {r.chapters.length > 0 && <div className="mt-10">
          <h3 className="eyebrow mb-4 text-sage">Inside the report</h3>
          <ol className="grid gap-x-8 sm:grid-cols-2">
            {r.chapters.map((c, i) => (
              <li key={c} className="flex items-baseline gap-4 border-t border-line py-3">
                <span className="font-mono text-sm text-maize-700 tabular">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-forest-900">{c}</span>
              </li>
            ))}
          </ol>
        </div>}
      </Reveal>

      <ReportViewer open={open} onClose={() => setOpen(false)} src={r.pdf} title={r.title} />
    </div>
  );
}
