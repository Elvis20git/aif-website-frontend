import { Reveal } from "./Reveal";
import { Visual, type Tone } from "./Visual";
import { TiltCard } from "./TiltCard";
import { cn } from "@/lib/cn";

/** Alternating product presentation: packshot slot + description + spec list. */
export function ProductFeature({ p, index, tone, eyebrow, dark = false }: { p: any; index: number; tone: Tone; eyebrow?: string; dark?: boolean }) {
  const rows = [
    { k: "For", v: p.audience },
    p.ingredients && { k: "Made from", v: p.ingredients },
    p.pack && { k: "Pack", v: p.pack },
    p.channel && { k: "Reaches people through", v: p.channel },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <article id={p.slug} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <Reveal className={index % 2 ? "lg:order-2" : ""}>
        <TiltCard>
          <div className="group relative">
            <Visual label={p.image?.alt || `${p.name} pack`} src={p.image?.src} alt={p.image?.alt || `${p.name} pack`} contain tone={tone} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-square rounded-[2rem] bg-white ring-1 ring-line" />
          </div>
        </TiltCard>
      </Reveal>
      <Reveal delay={0.1} className="max-w-prose">
        <p className={cn("eyebrow", dark ? "text-maize-200" : "text-sage")}>{eyebrow}</p>
        <h2 className={cn("mt-3 font-display text-display-sm font-medium", dark ? "text-white" : "text-forest-900")}>{p.name}</h2>
        <p className={cn("mt-5 text-lg leading-relaxed", dark ? "text-white/75" : "text-sage")}>{p.description}</p>
        <dl className={cn("mt-8 divide-y border-y", dark ? "divide-white/15 border-white/15" : "divide-line border-line")}>
          {rows.map((r) => (
            <div key={r.k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className={cn("eyebrow pt-0.5", dark ? "text-white/50" : "text-sage")}>{r.k}</dt>
              <dd className={dark ? "text-white" : "text-forest-900"}>{r.v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </article>
  );
}
