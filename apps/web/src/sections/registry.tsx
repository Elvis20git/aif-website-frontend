/**
 * Component registry: CMS section type → React component.
 * Each component reproduces the markup of the finalised website exactly; only the data source changed.
 * Section types and their fields are defined once in packages/shared/sections.json.
 */
import { ArrowUpRight, Factory, FlaskConical, Handshake, Package, Sprout } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import Link from "@/lib/link";
import Image from "@/lib/image";
import { cn } from "@/lib/cn";
import { useSite } from "@/lib/data";
import type { Collections, ImageObj, LinkObj, Product, Stat } from "@/lib/types";
import { HomeHero } from "@/components/HomeHero";
import { PageHero } from "@/components/PageHero";
import { StatGrid } from "@/components/StatGrid";
import { SectionHead } from "@/components/SectionHead";
import { Reveal } from "@/components/Reveal";
import { TiltCard } from "@/components/TiltCard";
import { Visual, type Tone } from "@/components/Visual";
import { ParallaxVisual } from "@/components/ParallaxVisual";
import { NewsCard } from "@/components/NewsCard";
import { Cta, TextLink } from "@/components/Cta";
import { Pending } from "@/components/Pending";
import { NextSteps } from "@/components/NextSteps";
import { LeadershipGrid } from "@/components/LeadershipGrid";
import { Timeline } from "@/components/Timeline";
import { ProductFeature } from "@/components/ProductFeature";
import { ReportFeature } from "@/components/ReportFeature";
import { NewsBrowser } from "@/components/NewsBrowser";
import { ContactForm } from "@/components/ContactForm";
import { LocationMap } from "@/components/LocationMap";
import { CopyEmail } from "@/components/CopyEmail";

export type SectionProps<D = Record<string, any>> = { data: D; collections: Collections; prev?: string; next?: string; index: number };

const BG: Record<string, { cls: string; dark?: boolean }> = {
  paper: { cls: "bg-paper" }, white: { cls: "bg-white" }, dark: { cls: "bg-forest-900 text-white", dark: true },
  gold: { cls: "bg-maize text-forest-950" }, mist: { cls: "bg-mist/60" },
};
const bg = (k?: string) => BG[k || "paper"] ?? BG.paper;
const has = (s?: string | null) => !!(s && String(s).trim());
const linkOk = (l: LinkObj | undefined): l is { label: string; href: string } => !!(l && l.href && l.label);

/* ------------------------------------------------------------------ heroes */
function HomeHeroSection({ data: d }: SectionProps) {
  return <HomeHero eyebrow={d.eyebrow} lines={d.lines ?? []} intro={d.intro} cta1={{ label: d.cta1?.label, href: d.cta1?.href || "/" }} cta2={{ label: d.cta2?.label, href: d.cta2?.href || "/" }} />;
}

function PageHeroSection({ data: d }: SectionProps) {
  return <PageHero eyebrow={d.eyebrow || undefined} title={d.title} intro={d.intro} />;
}

/* ------------------------------------------------------------------ statistics */
function Statistics({ data: d, index, next }: SectionProps) {
  const stats: Stat[] = d.stats ?? [];
  const b = bg(d.background);
  const anyPending = stats.some((s) => s.pending);
  const id = `stats-${index}`;
  // Home: the statistics band is followed directly by the mission feature on the same background.
  const flushBottom = next === "cta_banner";
  return (
    <section aria-labelledby={id} className={cn("relative py-20 md:py-28", b.cls, flushBottom && "!pb-0")}>
      <div className="shell">
        <SectionHead dark={b.dark} eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>}
          aside={anyPending && (has(d.pendingNote) || has(d.pendingSource)) ? <Pending tone={b.dark ? "dark" : "light"} source={d.pendingSource} note={d.pendingNote} /> : undefined}>
          {has(d.intro) ? d.intro : undefined}
        </SectionHead>
        {stats.length > 0 && <StatGrid stats={stats.map((s, i) => ({ ...s, id: String(i), decimals: s.decimals ?? undefined }))} dark={b.dark} className="rounded-3xl" />}
        {linkOk(d.cta) && <div className="mt-10"><Cta href={d.cta.href} variant={b.dark ? "light" : "primary"}>{d.cta.label}</Cta></div>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ image + text */
const ASPECT: Record<string, string> = {
  tall: "aspect-[4/5] rounded-[2rem] md:aspect-[5/6]", portrait: "aspect-[4/5] rounded-[2rem]", landscape: "aspect-[5/4] rounded-[2rem]", square: "aspect-square rounded-[2rem]",
};

function SplitFeature({ data: d, index, prev }: SectionProps) {
  const b = bg(d.background);
  const img: ImageObj | null = d.image;
  const right = d.imageSide === "right";
  const id = `feature-${index}`;
  const large = d.spacing === "large";
  // When it follows a section on the same background (e.g. the home statistics), it continues that band.
  const continues = prev === "statistics" && d.background === "paper";
  const pad = continues ? (large ? "pb-24 md:pb-32" : "pb-20 md:pb-28") : large ? "py-24 md:py-32" : "py-20 md:py-28";
  const label = img?.alt || d.imageLabel || d.title;
  const visual = d.parallax
    ? <ParallaxVisual label={label} src={img?.src} tone={(d.imageTone as Tone) || "forest"} className={ASPECT[d.aspect] ?? ASPECT.portrait} />
    : <Visual label={label} src={img?.src} alt={img?.alt} tone={(d.imageTone as Tone) || "forest"} className={ASPECT[d.aspect] ?? ASPECT.landscape} />;
  const textCls = cn("flex flex-col", right ? "max-w-prose" : large ? "gap-7" : "max-w-prose gap-6");
  return (
    <section aria-labelledby={id} className={cn(b.cls, pad)}>
      <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {!right && <Reveal>{visual}</Reveal>}
        <Reveal delay={right ? 0 : 0.1} className={textCls}>
          {has(d.eyebrow) && <p className={cn("eyebrow", right && "mb-4", b.dark ? "text-maize-200" : "text-sage")}>{d.eyebrow}</p>}
          <h2 id={id} className={cn("font-display text-display-sm font-medium", b.dark ? "text-white" : "text-forest-900")}>{d.title}</h2>
          {(d.body ?? []).map((t: string, i: number) => (
            <p key={i} className={cn(large ? "max-w-prose" : "", "text-lg leading-relaxed", right && "mt-6", b.dark ? "text-white/75" : "text-sage")}>{t}</p>
          ))}
          {has(d.quote) && (
            <blockquote className="border-l-2 border-maize pl-5 font-display text-xl leading-snug text-forest-900">
              “{d.quote}”
              <footer className="mt-3 flex flex-wrap items-center gap-3 font-sans text-sm text-sage">
                {d.quoteLabel} {d.quotePending && <Pending source={d.quotePendingSource} note={d.quotePendingNote} />}
              </footer>
            </blockquote>
          )}
          {has(d.secondTitle) && <h3 className="mt-4 font-display text-2xl text-forest-900">{d.secondTitle}</h3>}
          {(d.secondBody ?? []).map((t: string, i: number) => <p key={"s" + i} className="text-lg leading-relaxed text-sage">{t}</p>)}
          {has(d.note) && <p className="proto-note mt-6 rounded-2xl border border-dashed border-maize-600/40 bg-maize-100/60 p-4 text-sm text-maize-700">{d.note}</p>}
          {linkOk(d.cta) && <div className="pt-2"><Cta href={d.cta.href}>{d.cta.label}</Cta></div>}
          {linkOk(d.link) && <TextLink href={d.link.href} className="text-forest">{d.link.label}</TextLink>}
        </Reveal>
        {right && <Reveal delay={0.1}>{visual}</Reveal>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ home blocks */
const cardTones = ["maize", "forest", "sage"] as const;

function ImpactCards({ data: d, index }: SectionProps) {
  const id = `impact-${index}`;
  return (
    <section aria-labelledby={id} className="bg-forest-900 py-24 text-white md:py-32">
      <div className="shell">
        <SectionHead dark eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} aside={linkOk(d.cta) ? <Cta href={d.cta.href} variant="ghost-light">{d.cta.label}</Cta> : undefined} />
        <div className="grid gap-6 md:grid-cols-3">
          {(d.cards ?? []).map((area: any, i: number) => (
            <Reveal key={area.title + i} delay={i * 0.1}>
              <TiltCard className="h-full">
                <Link href={area.href || "/"} className="group relative flex h-[30rem] flex-col justify-end overflow-hidden rounded-[1.75rem] p-7 ring-1 ring-white/10 md:h-[34rem]">
                  <Visual label={area.image?.alt || area.title} src={area.image?.src} alt={area.image?.alt} tone={cardTones[i % 3]} sizes="(min-width: 768px) 33vw, 100vw" className="!absolute inset-0 -z-0" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/35 to-transparent transition-opacity duration-500 group-hover:opacity-90" aria-hidden="true" />
                  <div className="relative" style={{ transform: "translateZ(40px)" }}>
                    <span className="eyebrow text-maize-200">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-3 font-display text-3xl font-medium">{area.title}</h3>
                    <p className="mt-3 max-h-0 overflow-hidden text-white/80 opacity-0 transition-all duration-500 ease-out group-hover:max-h-40 group-hover:opacity-100 group-focus-visible:max-h-40 group-focus-visible:opacity-100 [@media(hover:none)]:max-h-40 [@media(hover:none)]:opacity-100">{area.summary}</p>
                    <span className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25 transition-all duration-500 group-hover:bg-maize group-hover:text-forest-950">
                      <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PartnersBanner({ data: d, collections, index }: SectionProps) {
  const partners = (collections.partners ?? []).filter((x) => x.showOnHome);
  if (!partners.length) return null;
  const id = `partners-${index}`;
  return (
    <section aria-labelledby={id} className="border-b border-line bg-paper py-16 md:py-20">
      <div className="shell">
        <Reveal className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <h2 id={id} className="eyebrow text-sage">{d.heading}</h2>
          {partners.some((x) => x.pending) && (has(d.pendingNote) || has(d.pendingSource)) && <Pending source={d.pendingSource} note={d.pendingNote} />}
        </Reveal>
        <Reveal>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-3 lg:grid-cols-6">
            {partners.map((x) => (
              <li key={x.slug} className="group flex h-full min-h-[7.5rem] flex-col items-center justify-center gap-1 bg-paper p-5 text-center transition-colors duration-300 hover:bg-white">
                {x.logo?.src ? (
                  <span className="relative h-12 w-32"><Image src={x.logo.src} alt={x.name} fill sizes="128px" className="object-contain opacity-70 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" /></span>
                ) : (
                  <span className="font-display text-lg font-semibold leading-tight tracking-tight text-forest-900/55 transition-colors duration-300 group-hover:text-forest-900">{x.name}</span>
                )}
                <span className="text-xs text-sage/80">{x.group === "shareholder" ? "Shareholder" : "Programme partner"}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        {linkOk(d.link) && <div className="mt-8"><TextLink href={d.link.href} className="text-forest">{d.link.label}</TextLink></div>}
      </div>
    </section>
  );
}

function Packs({ items, className }: { items: Product[]; className?: string }) {
  return (
    <div className={"grid gap-3 " + (items.length >= 3 ? "grid-cols-3" : "grid-cols-2") + " " + (className ?? "")}>
      {items.slice(0, 3).map((p, i) => (
        <div key={p.slug} className="relative aspect-square overflow-hidden rounded-2xl bg-white shadow-lift transition-transform duration-700 ease-out group-hover:-translate-y-1" style={{ transitionDelay: `${i * 60}ms` }}>
          {p.image?.src && <Image src={p.image.src} alt={p.image.alt || `${p.name} pack`} fill sizes="(min-width: 1024px) 14vw, 30vw" className="object-contain transition-transform duration-700 ease-out group-hover:scale-105" />}
        </div>
      ))}
    </div>
  );
}

function ProductsShowcase({ data: d, collections, index }: SectionProps) {
  const products = collections.products ?? [];
  const cats = collections.productCategories ?? [];
  const institutional = products.filter((x) => x.category === "institutional");
  const consumer = products.filter((x) => x.category === "consumer");
  const href = (slug: string, fb: string) => cats.find((c) => c.slug === slug)?.href || fb;
  const id = `products-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper py-24 md:py-32">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>}>{d.intro}</SectionHead>
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <Link href={href("institutional", "/products/institutional")} className="group relative flex h-full min-h-[28rem] flex-col overflow-hidden rounded-[2rem] bg-forest-800 p-8 text-white md:p-10">
              <div className="relative flex h-full flex-col">
                <p className="eyebrow text-maize-200">{d.institutionalEyebrow}</p>
                <h3 className="mt-4 max-w-sm font-display text-4xl font-medium leading-tight">{d.institutionalTitle}</h3>
                <Packs items={institutional} className="mt-8" />
                <ul className="mt-auto flex flex-col divide-y divide-white/15 pt-10">
                  {institutional.map((x) => (
                    <li key={x.slug} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="font-display text-xl">{x.name}</span>
                      <span className="text-right text-sm text-white/60">{x.audience}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-2 font-medium">{d.institutionalLink} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <Link href={href("consumer", "/products/consumer")} className="group relative flex h-full min-h-[28rem] flex-col overflow-hidden rounded-[2rem] bg-maize p-8 text-forest-950 md:p-10">
              <div className="relative flex h-full flex-col">
                <p className="eyebrow text-forest-900/70">{d.consumerEyebrow}</p>
                <h3 className="mt-4 max-w-sm font-display text-4xl font-medium leading-tight">{d.consumerTitle}</h3>
                <Packs items={consumer} className="mt-8" />
                <ul className="mt-auto flex flex-col divide-y divide-forest-950/15 pt-10">
                  {consumer.map((x) => (
                    <li key={x.slug} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="font-display text-xl">{x.name}</span>
                      <span className="text-right text-sm text-forest-950/65">{x.audience}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-2 font-medium">{d.consumerLink} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function NewsLatest({ data: d, collections, index }: SectionProps) {
  const latest = (collections.news ?? []).slice(0, Math.max(1, Number(d.count) || 3));
  if (!latest.length) return null;
  const id = `news-${index}`;
  return (
    <section aria-labelledby={id} className="border-t border-line bg-white py-24 md:py-32">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} aside={linkOk(d.cta) ? <Cta href={d.cta.href} variant="ghost">{d.cta.label}</Cta> : undefined} />
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          {latest.map((a, i) => <Reveal key={a.slug} delay={i * 0.08}><NewsCard a={a} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ about */
function StatementStory({ data: d }: SectionProps) {
  return (
    <section className="bg-paper py-20 md:py-28">
      <div className="shell grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal>
          <p className="font-display text-display-sm font-medium text-forest-900">
            {d.statement} <span className="text-sage">{d.statementMuted}</span>
          </p>
        </Reveal>
        <Reveal delay={0.1} className="flex max-w-prose flex-col gap-5 text-lg leading-relaxed text-ink/80">
          {(d.paragraphs ?? []).map((t: string, i: number) => <p key={i}>{t}</p>)}
        </Reveal>
      </div>
    </section>
  );
}

function VisionMission({ data: d, index }: SectionProps) {
  const id = `purpose-${index}`;
  return (
    <section aria-labelledby={id} className="bg-forest-900 py-20 text-white md:py-28">
      <div className="shell">
        <Reveal className="mb-12 flex flex-wrap items-center justify-between gap-4">
          <h2 id={id} className="eyebrow text-maize-200">{d.heading}</h2>
          {d.pending && <Pending tone="dark" source={d.pendingSource} note={d.pendingNote} />}
        </Reveal>
        <div className="grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-2">
          {[{ k: d.visionLabel, v: d.vision }, { k: d.missionLabel, v: d.mission }].map((x, i) => (
            <Reveal key={i} delay={i * 0.1} className="bg-forest-900 p-8 md:p-12">
              <h3 className="eyebrow text-white/50">{x.k}</h3>
              <p className="mt-6 font-display text-2xl leading-snug md:text-[1.9rem]">{x.v}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Facts({ data: d, index }: SectionProps) {
  const id = `glance-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper py-20 md:py-28">
      <div className="shell grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <ParallaxVisual label={d.image?.alt || d.title} src={d.image?.src} tone={(d.imageTone as Tone) || "sage"} className="aspect-[4/3] rounded-[2rem]" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 id={id} className="font-display text-display-sm font-medium text-forest-900">{d.title}</h2>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {(d.facts ?? []).map((f: any, i: number) => (
              <div key={i} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="eyebrow pt-1 text-sage">{f.k}</dt>
                <dd className="flex flex-wrap items-center gap-3 text-lg text-forest-900">{f.v}{f.pending && <Pending source={f.source} />}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

const ProtoNote = ({ text, className }: { text: string; className?: string }) => (
  <p className={cn("proto-note max-w-prose rounded-2xl border border-dashed border-maize-600/40 bg-maize-100/60 p-5 text-sm text-maize-700", className)}>{text}</p>
);

function Note({ data: d }: SectionProps) {
  if (!has(d.text)) return null;
  return <section className="proto-note bg-paper pt-12"><div className="shell"><ProtoNote text={d.text} /></div></section>;
}

function Leadership({ data: d, collections }: SectionProps) {
  const leaders = (collections.executives ?? []).map((l) => ({ slug: l.slug, name: l.name, title: l.title, photo: l.photo?.src ?? "", photoAlt: l.photo?.alt, intro: l.intro, bio: l.bio ?? [] }));
  return (
    <section aria-label="Executive leadership" className="bg-paper py-20 md:py-28">
      <div className="shell">
        {has(d.note) && <ProtoNote text={d.note} className="mb-12" />}
        {leaders.length ? <LeadershipGrid leaders={leaders} /> : <p className="text-sage">{d.emptyText || "Leadership profiles will appear here."}</p>}
      </div>
    </section>
  );
}

const icons = { nutrition: FlaskConical, "value-chains": Sprout, manufacturing: Factory, partnerships: Handshake, brands: Package } as const;
const pillarTones = ["maize", "forest", "sage", "deep", "earth"] as const;

function Pillars({ data: d }: SectionProps) {
  return (
    <section className="bg-paper py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={d.title} />
        <ol className="flex flex-col gap-20 md:gap-28">
          {(d.pillars ?? []).map((x: any, i: number) => {
            const Icon = icons[x.icon as keyof typeof icons] ?? Package;
            return (
              <li key={x.title + i} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <Reveal className={i % 2 ? "lg:order-2" : ""}>
                  <Visual label={x.image?.alt || x.imageLabel || x.title} src={x.image?.src} alt={x.image?.alt} tone={pillarTones[i % 5]} className="aspect-[5/4] rounded-[2rem]" />
                </Reveal>
                <Reveal delay={0.1} className="max-w-prose">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest text-maize shadow-lift"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <h3 className="mt-8 font-display text-3xl font-medium text-forest-900 md:text-4xl">{x.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-sage">{x.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Sdgs({ data: d, index }: SectionProps) {
  const id = `sdgs-${index}`;
  return (
    <section aria-labelledby={id} className="bg-forest-900 py-20 text-white md:py-28">
      <div className="shell">
        <SectionHead dark eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} />
        <ul className="grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-3">
          {(d.goals ?? []).map((g: any, i: number) => (
            <Reveal as="li" key={g.goal + g.title} delay={i * 0.08} className="flex h-full flex-col gap-6 bg-forest-900 p-8 md:p-10">
              <span className="font-display text-7xl font-semibold leading-none tracking-tight text-maize tabular">{String(g.goal).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-2xl">{g.title}</h3>
                <p className="mt-3 text-white/70">{g.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TimelineSection({ data: d }: SectionProps) {
  return (
    <section aria-label="Milestones" className="bg-paper py-20 md:py-28">
      <div className="shell">
        {has(d.note) && <ProtoNote text={d.note} className="mb-12" />}
        {(d.milestones ?? []).length > 0 && <Timeline items={d.milestones} />}
      </div>
    </section>
  );
}

function ModelPoints({ data: d, index }: SectionProps) {
  const id = `model-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} />
        <div className="grid gap-px overflow-hidden rounded-3xl bg-line md:grid-cols-3">
          {(d.points ?? []).map((m: any, i: number) => (
            <Reveal key={m.k + i} delay={i * 0.08} className="bg-paper p-8">
              <span className="font-mono text-sm text-maize-700">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-display text-2xl text-forest-900">{m.k}</h3>
              <p className="mt-3 text-sage">{m.v}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PartnerCard({ p, i }: { p: any; i: number }) {
  return (
    <Reveal as="li" delay={(i % 3) * 0.08} className="group flex h-full flex-col rounded-3xl bg-white p-7 ring-1 ring-line transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lift">
      <div className="relative mb-8 flex h-20 items-center justify-center rounded-2xl bg-paper font-mono text-[10px] uppercase tracking-[0.14em] text-sage/70">
        {p.logo?.src ? <Image src={p.logo.src} alt={`${p.name} logo`} fill sizes="300px" className="object-contain p-3" /> : <span className="proto-note">Logo to be supplied</span>}
      </div>
      <p className="eyebrow text-sage">{p.role}</p>
      <h3 className="mt-2 font-display text-2xl font-medium text-forest-900">{p.name}</h3>
      <p className="mt-3 flex-1 text-sage">{p.body}</p>
      {p.pending && <Pending className="mt-6 self-start" source="Who We Are, Our Approach, FAQs" />}
    </Reveal>
  );
}

function PartnerGroup({ data: d, collections, index }: SectionProps) {
  const list = (collections.partners ?? []).filter((x) => x.group === d.group);
  if (!list.length) return null;
  const id = `partners-${d.group}-${index}`;
  return (
    <section aria-labelledby={id} className={cn(bg(d.background).cls, "py-20 md:py-28")}>
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} aside={has(d.note) ? <Pending source={d.pendingSource} note={d.note} /> : undefined} />
        <ul className={cn("grid gap-5 sm:grid-cols-2", d.group === "shareholder" && "lg:grid-cols-3")}>{list.map((x, i) => <PartnerCard key={x.slug} p={x} i={i} />)}</ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ impact */
function BigNumber({ data: d, index }: SectionProps) {
  const id = `big-${index}`;
  return (
    <section aria-labelledby={id} className="relative overflow-hidden bg-maize py-20 text-forest-950 md:py-28">
      <div className="shell grid items-end gap-10 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <p className="eyebrow mb-4 text-forest-900/70">{d.eyebrow}</p>
          <h2 id={id} className="font-display text-[clamp(5rem,16vw,13rem)] font-semibold leading-[0.85] tracking-[-0.05em] tabular">{d.number}</h2>
          <p className="font-display text-3xl font-medium md:text-4xl">{d.unit}</p>
        </Reveal>
        <Reveal delay={0.1}><p className="max-w-prose text-xl leading-relaxed">{d.text}</p></Reveal>
      </div>
    </section>
  );
}

function WideImage({ data: d }: SectionProps) {
  return (
    <section aria-label={d.image?.alt || "Photography"} className="bg-paper pt-20 md:pt-28">
      <div className="shell"><Reveal><ParallaxVisual label={d.image?.alt || "Photo"} src={d.image?.src} tone="forest" className="aspect-[16/9] rounded-[2rem] md:aspect-[21/9]" /></Reveal></div>
    </section>
  );
}

function Steps({ data: d, index }: SectionProps) {
  const id = `steps-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>}>{has(d.intro) ? d.intro : undefined}</SectionHead>
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {(d.steps ?? []).map((s: any, i: number) => (
            <Reveal as="li" key={s.title + i} delay={i * 0.08} className="group relative flex flex-col gap-4 rounded-3xl bg-white p-7 ring-1 ring-line transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-forest font-mono text-sm text-maize tabular">{i + 1}</span>
              <h3 className="font-display text-2xl text-forest-900">{s.title}</h3>
              <p className="text-sage">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Network({ data: d, index }: SectionProps) {
  const id = `network-${index}`;
  const stats: Stat[] = d.stats ?? [];
  return (
    <section aria-labelledby={id} className="bg-forest-900 py-20 text-white md:py-28">
      <div className="shell">
        <SectionHead dark eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} />
        {stats.length > 0 && <StatGrid stats={stats.map((s, i) => ({ ...s, id: String(i), decimals: s.decimals ?? undefined }))} dark className="rounded-3xl" />}
        <Reveal className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="eyebrow text-white/50">{d.listATitle}</h3>
            <ul className="mt-5 flex flex-wrap gap-2">{(d.listA ?? []).map((c: string) => <li key={c} className="rounded-full px-4 py-2 ring-1 ring-white/20">{c}</li>)}</ul>
          </div>
          <div>
            <h3 className="eyebrow text-white/50">{d.listBTitle}</h3>
            <ul className="mt-5 flex flex-wrap gap-2">{(d.listB ?? []).map((c: string) => <li key={c} className="rounded-full bg-white/10 px-4 py-2">{c}</li>)}</ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ChipsCloud({ data: d, index }: SectionProps) {
  const id = `chips-${index}`;
  return (
    <section aria-labelledby={id} className="overflow-hidden bg-paper py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} aside={has(d.note) ? <Pending source={d.pendingSource} note={d.note} /> : undefined} />
      </div>
      <Reveal>
        <ul className="flex flex-wrap justify-center gap-3 px-5">
          {(d.items ?? []).map((r: string, i: number) => (
            <li key={r} className={"rounded-full px-5 py-3 font-display text-xl md:text-2xl " + (i % 3 === 0 ? "bg-forest text-white" : i % 3 === 1 ? "bg-white text-forest-900 ring-1 ring-line" : "bg-maize-100 text-forest-900")}>{r}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function ImagePoints({ data: d }: SectionProps) {
  return (
    <section aria-label="How we grow people" className="bg-white py-20 md:py-28">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <Visual label={d.image?.alt || "Photo"} src={d.image?.src} alt={d.image?.alt} position="60% 50%" tone="sage" className="aspect-[4/5] rounded-[2rem]" />
        </Reveal>
        <ul className="flex flex-col divide-y divide-line">
          {(d.points ?? []).map((x: any, i: number) => (
            <Reveal as="li" key={x.title + i} delay={i * 0.05} className="py-8 first:pt-0">
              <h3 className="font-display text-3xl font-medium text-forest-900">{x.title}</h3>
              <p className="mt-3 max-w-prose text-lg leading-relaxed text-sage">{x.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CtaBanner({ data: d, prev }: SectionProps) {
  // Directly after a statistics band it sits inside that band (as on the Employment page).
  const attached = prev === "statistics";
  return (
    <section className={cn("bg-paper", attached ? "pb-20 pt-14 md:pb-28" : "py-20 md:py-28")}>
      <div className="shell">
        <Reveal className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h3 className="font-display text-3xl">{d.title}</h3>
            {has(d.body) && <p className="mt-2 text-white/70">{d.body}</p>}
          </div>
          {linkOk(d.cta) && <Cta href={d.cta.href} variant="light">{d.cta.label}</Cta>}
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ products, reports, news */
const productTones: Record<string, Tone[]> = { institutional: ["deep", "sage", "forest"], consumer: ["maize", "earth"] };

function ProductsList({ data: d, collections }: SectionProps) {
  const list = (collections.products ?? []).filter((x) => x.category === d.category);
  const tones = productTones[d.category] ?? ["forest", "sage", "earth"];
  return (
    <section aria-label="Product details" className="bg-paper py-20 md:py-28">
      <div className="shell flex flex-col gap-24 md:gap-32">
        {list.map((x, i) => <ProductFeature key={x.slug} p={x} index={i} tone={tones[i % tones.length]} eyebrow={d.eyebrow} />)}
      </div>
    </section>
  );
}

function ProductRange({ data: d, collections, index }: SectionProps) {
  const list = (collections.products ?? []).filter((x) => x.category === d.category);
  const id = `range-${index}`;
  return (
    <section aria-labelledby={id} className="relative overflow-hidden bg-maize py-20 text-forest-950 md:py-28">
      <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-white/25 blur-3xl" aria-hidden="true" />
      <div className="shell relative">
        <Reveal className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <h2 id={id} className="max-w-xl font-display text-display-sm font-medium">{d.title}</h2>
          {has(d.markets) && <p className="flex flex-wrap items-center gap-3 text-forest-900/80">{d.markets} {d.marketsPending && <Pending source={d.marketsPendingSource} note={d.marketsPendingNote} />}</p>}
        </Reveal>
        <ul className="grid gap-6 md:grid-cols-2">
          {list.map((x, i) => (
            <Reveal as="li" key={x.slug} delay={i * 0.1}>
              <div className="group flex h-full flex-col justify-between gap-10 rounded-[2rem] bg-white/55 p-8 ring-1 ring-forest-950/10 backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:bg-white/80 hover:shadow-lift">
                <div>
                  <p className="eyebrow text-forest-900/60">{x.audience}</p>
                  <h3 className="mt-3 font-display text-4xl font-medium">{x.name}</h3>
                </div>
                <p className="font-mono text-sm text-forest-900/70">{[x.pack, x.ingredients].filter(Boolean).join(" · ")}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const toFeature = (r: any) => ({
  slug: r.slug, title: r.title, theme: r.theme ?? "", type: r.type, period: r.period || String(r.year), pages: r.pages ?? null,
  sizeMB: r.sizeMB ?? null, pdf: r.pdf ?? "", cover: r.cover?.src ?? "", coverAlt: r.cover?.alt, chapters: r.chapters ?? [], description: r.description ?? "",
});

function Reports({ data: d, collections }: SectionProps) {
  const reports = (collections.reports ?? []).filter((r) => r.pdf).map(toFeature);
  const [latest, ...older] = reports;
  return (
    <section aria-label="Latest report" className="bg-paper py-20 md:py-28">
      <div className="shell">
        {latest ? <ReportFeature r={latest} /> : <p className="text-sage">{d.emptyText || "Reports will appear here once published."}</p>}
        {older.length > 0 && (
          <div className="mt-24 border-t border-line pt-14">
            <h2 className="mb-10 font-display text-display-sm font-medium text-forest-900">{d.olderTitle}</h2>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {older.map((r) => (
                <Reveal as="li" key={r.slug}>
                  <a href={r.pdf} target="_blank" rel="noopener noreferrer" className="group block">
                    <div className="relative aspect-[1/1.414] overflow-hidden rounded-xl bg-forest shadow-lift">
                      {r.cover && <Image src={r.cover} alt={r.coverAlt || r.title} fill sizes="300px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                    </div>
                    <p className="eyebrow mt-4 text-sage">{r.type} · {r.period}</p>
                    <h3 className="mt-1 font-display text-xl text-forest-900">{r.title}</h3>
                  </a>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function NewsListing({ data: d, collections, index }: SectionProps) {
  const sorted = collections.news ?? [];
  const featured = sorted.find((a) => a.featured) ?? sorted[0];
  const rest = sorted.filter((a) => a !== featured);
  if (!featured) return <section className="bg-paper py-24"><div className="shell text-sage">{d.emptyText || "News articles will appear here once published."}</div></section>;
  return (
    <>
      <section aria-labelledby={`featured-${index}`} className="bg-white py-16 md:py-20">
        <div className="shell">
          <h2 id={`featured-${index}`} className="eyebrow mb-8 text-sage">{d.featuredLabel}</h2>
          <Reveal><NewsCard a={featured} large className="lg:max-w-4xl" /></Reveal>
        </div>
      </section>
      {rest.length > 0 && (
        <section aria-labelledby={`all-news-${index}`} className="border-t border-line bg-paper py-16 md:py-24">
          <div className="shell">
            <h2 id={`all-news-${index}`} className="mb-8 font-display text-display-sm font-medium text-forest-900">{d.allTitle}</h2>
            <NewsBrowser articles={rest} />
          </div>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ contact & careers */
function Contact({ data: d }: SectionProps) {
  const { settings: site } = useSite();
  return (
    <section aria-label="Contact details and form" className="bg-paper py-20 md:py-28">
      <div className="shell grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal className="flex flex-col gap-10">
          <div>
            <h2 className="eyebrow mb-4 text-sage">{d.visitTitle}</h2>
            <address className="font-display text-2xl not-italic leading-snug text-forest-900">
              {site.legalName}<br />
              {(site.addressLines ?? []).map((l) => <span key={l}>{l}<br /></span>)}
            </address>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {(d.routes ?? []).map((r: any, i: number) => (
              <li key={r.k + i} className="py-6">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="eyebrow text-sage">{r.k}</h3>
                  {r.pending && <Pending source={r.pendingSource} note={r.pendingNote} />}
                </div>
                {has(r.email) && <CopyEmail email={r.email} className="mt-2 text-lg font-medium text-forest-900" />}
                {has(r.note) && <p className="mt-1 text-[15px] text-sage">{r.note}</p>}
                {linkOk(r.link) && (
                  <Link href={r.link.href} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-forest">
                    <span className="link-underline">{r.link.label}</span> <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {(site.socials ?? []).length > 0 && (
            <div>
              <h2 className="eyebrow mb-4 text-sage">{d.followTitle}</h2>
              <ul className="flex flex-wrap gap-2">
                {site.socials.map((s) => (
                  <li key={s.name}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm text-forest ring-1 ring-line transition-all hover:-translate-y-0.5 hover:ring-forest/30">
                      {s.name} <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mb-8 font-display text-display-sm font-medium text-forest-900">{d.formTitle}</h2>
          <ContactForm topics={d.topics ?? []} success={d.success || "Thank you."} />
        </Reveal>
      </div>
    </section>
  );
}

function MapSection({ data: d, index }: SectionProps) {
  const { settings: site } = useSite();
  const id = `find-us-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper pb-20 md:pb-28">
      <div className="shell">
        <h2 id={id} className="eyebrow mb-6 text-sage">{d.heading}</h2>
        <Reveal><LocationMap legalName={site.legalName} address={site.addressLines ?? []} mapsUrl={site.mapsUrl} /></Reveal>
      </div>
    </section>
  );
}

function Values({ data: d, index }: SectionProps) {
  const id = `values-${index}`;
  return (
    <section aria-labelledby={id} className="bg-paper py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} />
        <ul className="grid gap-px overflow-hidden rounded-3xl bg-line sm:grid-cols-2 lg:grid-cols-5">
          {(d.values ?? []).map((v: any, i: number) => (
            <Reveal as="li" key={v.name + i} delay={i * 0.06} className="flex flex-col gap-3 bg-paper p-7 transition-colors duration-300 hover:bg-white">
              <span className="font-display text-3xl font-medium text-forest-900">{v.name}</span>
              <span className="text-[15px] text-sage">{v.body}</span>
            </Reveal>
          ))}
        </ul>
        {has(d.note) && <p className="proto-note mt-4 text-sm text-sage">{d.note}</p>}
      </div>
    </section>
  );
}

function Openings({ data: d, index }: SectionProps) {
  const { settings: site } = useSite();
  const id = `openings-${index}`;
  const list = d.openings ?? [];
  return (
    <section aria-labelledby={id} className="bg-white py-20 md:py-28">
      <div className="shell">
        <SectionHead eyebrow={d.eyebrow} title={<span id={id}>{d.title}</span>} />
        {list.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {list.map((o: any, i: number) => (
              <Reveal as="li" key={o.title + i} className="py-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-3xl text-forest-900">{o.title}</h3>
                  {has(o.note) && <Pending source={o.pendingSource} note={o.note} />}
                </div>
                <p className="mt-2 font-mono text-sm text-sage">{[o.team, o.location].filter(Boolean).join(" · ")}</p>
                <p className="mt-3 max-w-prose text-sage">{o.summary}</p>
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="text-sage">{d.emptyText}</p>
        )}
        {has(d.applyTitle) && (
          <Reveal className="mt-12 rounded-3xl bg-forest p-8 text-white md:p-12">
            <h3 className="font-display text-3xl">{d.applyTitle}</h3>
            <p className="mt-3 max-w-prose text-white/75">{d.applyBody}</p>
            {site.recruitmentEmail && <CopyEmail email={site.recruitmentEmail} dark className="mt-6 text-xl font-medium" />}
          </Reveal>
        )}
      </div>
    </section>
  );
}

function NextStepsSection({ data: d }: SectionProps) {
  const items = (d.items ?? []).filter((x: any) => x.href && x.label);
  if (!items.length) return null;
  return <NextSteps title={d.title || "Keep exploring"} items={items} />;
}

export const registry: Record<string, ComponentType<SectionProps>> = {
  home_hero: HomeHeroSection, page_hero: PageHeroSection, statistics: Statistics, split_feature: SplitFeature,
  impact_cards: ImpactCards, partners_banner: PartnersBanner, products_showcase: ProductsShowcase, news_latest: NewsLatest,
  statement_story: StatementStory, vision_mission: VisionMission, facts: Facts, note: Note, leadership: Leadership,
  pillars: Pillars, sdgs: Sdgs, timeline: TimelineSection, model_points: ModelPoints, partner_group: PartnerGroup,
  big_number: BigNumber, wide_image: WideImage, steps: Steps, network: Network, chips_cloud: ChipsCloud,
  image_points: ImagePoints, cta_banner: CtaBanner, products_list: ProductsList, product_range: ProductRange,
  reports: Reports, news_listing: NewsListing, contact: Contact, map: MapSection, values: Values, openings: Openings,
  next_steps: NextStepsSection,
};

export function Sections({ sections, collections }: { sections: { id: number | string; type: string; data: any }[]; collections: Collections }): ReactNode {
  return sections.map((s, i) => {
    const C = registry[s.type];
    if (!C) return null; // unknown types are skipped rather than breaking the page
    return <C key={`${s.type}-${s.id}-${i}`} data={s.data ?? {}} collections={collections} index={i} prev={sections[i - 1]?.type} next={sections[i + 1]?.type} />;
  });
}
