import Link from "@/lib/link";
import type { Settings, Site } from "@/lib/types";
import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { CopyEmail } from "./CopyEmail";

/** Compact global footer: statement + CTAs | link columns, then one contact row and one legal row. */
export function Footer({ site, nav }: { site: Settings; nav: Site["navigation"] }) {
  const year = new Date().getFullYear();
  const copyright = String(site.copyright || "© {year} {company}. All rights reserved.").replace("{year}", String(year)).replace("{company}", site.legalName ?? "");
  const col = "eyebrow mb-3 text-white/45";
  const list = "space-y-1.5 text-[15px] text-white/80";
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-white" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="pointer-events-none absolute -right-40 -top-48 h-[26rem] w-[26rem] rounded-full bg-maize/10 blur-3xl" aria-hidden="true" />
      <div className="shell relative pb-8 pt-12 md:pt-14">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1.5fr] lg:gap-16">
          <div className="flex flex-col gap-6">
            <p className="max-w-[18ch] font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-[1.1] tracking-[-0.02em]">
              {site.footerStatement} <span className="text-maize">{site.footerAccent}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {(site.footerButtons ?? []).map((b, i) => (
                <Link key={b.href + i} href={b.href} className={i === 0
                  ? "group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-forest-900 transition-colors hover:bg-maize"
                  : "group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ring-1 ring-white/25 transition-colors hover:bg-white/10"}>
                  {b.label} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h2 className={col}>Explore</h2>
              <ul className={list}>
                {nav.footerExplore.map((n) => (
                  <li key={n.label + n.href}><Link className="link-underline hover:text-white" href={n.href}>{n.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={col}>Company</h2>
              <ul className={list}>
                {nav.footerCompany.map((n) => (
                  <li key={n.label + n.href}><Link className="link-underline hover:text-white" href={n.href}>{n.label}</Link></li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h2 className={col}>Follow</h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-white/80 sm:block sm:space-y-1.5">
                {(site.socials ?? []).map((s: any) => (
                  <li key={s.name}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 hover:text-white">
                      <span className="link-underline">{s.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-5 border-t border-white/10 pt-6 text-sm text-white/70 md:grid-cols-[1.4fr_1fr_auto] md:items-center md:gap-10">
          <address className="not-italic leading-relaxed">
            <span className="font-medium text-white">{site.legalName}</span>
            <span className="hidden md:inline"> · </span>
            <br className="md:hidden" />
            {(site.addressLines ?? []).join(", ")}
          </address>
          <div className="flex flex-wrap items-center gap-x-3">
            <span className="text-white/45">Enquiries</span>
            <CopyEmail email={site.email} dark />
          </div>
          <Wordmark className="text-white/90" />
        </div>
        <p className="mt-5 text-xs text-white/45">{copyright}</p>
      </div>
    </footer>
  );
}
