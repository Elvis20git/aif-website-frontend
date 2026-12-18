import Link from "@/lib/link";
import { usePathname } from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { isActive, sectionOf } from "@/lib/nav";
import { useSite } from "@/lib/data";
import type { NavItem } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Wordmark } from "./Wordmark";

export function Header() {
  const pathname = usePathname() || "/";
  const { settings, navigation } = useSite();
  const nav = navigation.header;
  const cta = settings.headerCta;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = sectionOf(nav, pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(null); setDrawer(false); }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setDrawer(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const enter = useCallback((label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  }, []);
  const leave = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  }, []);

  const solid = scrolled || open !== null;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-500 ease-out",
        drawer ? "bg-transparent text-white" : solid ? "bg-paper/90 text-ink shadow-[0_1px_0_rgba(14,58,44,0.08)] backdrop-blur-xl" : "bg-transparent text-white"
      )}
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      {/* Gradient scrim behind the header when in transparent state so white nav text stays legible
          over any background colour, including light sections. Fades out as the header goes solid. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-forest-950/40 to-transparent",
          "transition-opacity duration-500",
          solid || drawer ? "opacity-0" : "opacity-100"
        )}
      />

      <div className={cn("shell flex items-center justify-between transition-[height] duration-500", scrolled ? "h-16" : "h-20 md:h-24")}>
        <Link href="/" aria-label="Africa Improved Foods — home" className="relative z-10 shrink-0">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = current?.label === item.label;
              const hasMenu = !!item.children?.length;
              const isOpen = open === item.label;
              return (
                <li key={item.label} className="relative" onMouseEnter={() => hasMenu && enter(item.label)} onMouseLeave={() => hasMenu && leave()}>
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors duration-300",
                        hasMenu && "pr-1.5",
                        solid ? "hover:text-forest" : "hover:text-maize-200"
                      )}
                    >
                      {item.label}
                      {active && (
                        <motion.span layoutId="nav-active" className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-maize" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                      )}
                    </Link>
                    {hasMenu && (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`menu-${item.label}`}
                        aria-label={`Show ${item.label} pages`}
                        onClick={() => setOpen(isOpen ? null : item.label)}
                        className="grid h-8 w-6 place-items-center rounded-full"
                      >
                        <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", isOpen && "rotate-180")} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <AnimatePresence>
                    {hasMenu && isOpen && (
                      <motion.div
                        id={`menu-${item.label}`}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-0 top-full origin-top-left pt-3"
                      >
                        <ul className="min-w-[15rem] rounded-2xl bg-white p-2 text-ink shadow-menu ring-1 ring-forest/5">
                          {item.children!.map((c, i) => {
                            const here = isActive(pathname, c.href);
                            return (
                              <motion.li key={c.href} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i + 0.05 }}>
                                <Link
                                  href={c.href}
                                  aria-current={here ? "page" : undefined}
                                  className={cn(
                                    "group flex items-center justify-between gap-6 whitespace-nowrap rounded-xl px-4 py-3 text-[15px] transition-colors duration-200",
                                    here ? "bg-forest-50 text-forest" : "hover:bg-paper"
                                  )}
                                >
                                  <span className="flex items-center gap-3">
                                    <span className={cn("h-1.5 w-1.5 rounded-full transition-colors", here ? "bg-maize" : "bg-line group-hover:bg-forest")} aria-hidden="true" />
                                    {c.label}
                                  </span>
                                  <ArrowUpRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                                </Link>
                              </motion.li>
                            );
                          })}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden lg:block">
          {cta?.href && <Link
            href={cta.href}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300",
              solid ? "bg-forest text-white hover:bg-forest-600" : "bg-white/10 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/20"
            )}
          >
            {cta.label}
          </Link>}
        </div>

        <button
          type="button"
          className="relative z-10 -mr-2 grid h-11 w-11 place-items-center rounded-full lg:hidden"
          aria-expanded={drawer}
          aria-controls="mobile-nav"
          aria-label={drawer ? "Close menu" : "Open menu"}
          onClick={() => setDrawer((d) => !d)}
        >
          {drawer ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>{drawer && <MobileNav pathname={pathname} nav={nav} />}</AnimatePresence>
    </header>
  );
}

function MobileNav({ pathname, nav }: { pathname: string; nav: NavItem[] }) {
  const [expanded, setExpanded] = useState<string | null>(sectionOf(nav, pathname)?.label ?? null);
  return (
    <motion.div
      id="mobile-nav"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-0 overflow-y-auto bg-forest-900 text-white lg:hidden"
      style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 6rem)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 2rem)" }}
    >
      <nav aria-label="Mobile" className="shell">
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {nav.map((item, i) => {
            const isOpen = expanded === item.label;
            return (
              <motion.li key={item.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.04 }}>
                <div className="flex items-center justify-between">
                  <Link href={item.href} className={cn("block py-4 font-display text-3xl font-medium tracking-tight", sectionOf(nav, pathname)?.label === item.label && "text-maize")}>
                    {item.label}
                  </Link>
                  {!!item.children?.length && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} pages`}
                      onClick={() => setExpanded(isOpen ? null : item.label)}
                      className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/20"
                    >
                      <ChevronDown className={cn("h-5 w-5 transition-transform duration-300", isOpen && "rotate-180")} />
                    </button>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {!!item.children?.length && isOpen && (
                    <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} aria-current={isActive(pathname, c.href) ? "page" : undefined} className={cn("block py-2.5 pl-1 text-lg", isActive(pathname, c.href) ? "text-maize" : "text-white/75")}>
                            {c.label}
                          </Link>
                        </li>
                      ))}
                      <li className="h-3" />
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-white/70">
          <Link href="/careers" className="hover:text-white">Careers</Link>
          <Link href="/impact/annual-report" className="hover:text-white">Reports</Link>
        </div>
      </nav>
    </motion.div>
  );
}
