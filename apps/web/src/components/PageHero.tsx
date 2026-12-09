import Link from "@/lib/link";
import { usePathname } from "@/lib/router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { isActive, sectionOf } from "@/lib/nav";
import { useSite } from "@/lib/data";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

/** Inner-page opener: deep-forest stage, section eyebrow, title, intro and sibling-page tabs. */
export function PageHero({ title, intro, eyebrow, children }: { title: string; intro?: string; eyebrow?: string; children?: ReactNode }) {
  const pathname = usePathname() || "/";
  const section = sectionOf(useSite().navigation.header, pathname);
  return (
    <section className="relative isolate overflow-hidden bg-forest-900 text-white">
      <div className="grain absolute inset-0 -z-10 bg-[radial-gradient(90%_120%_at_85%_0%,#1f6a4f_0%,#0e3a2c_40%,#05170f_100%)]" aria-hidden="true" />
      <div className="absolute -bottom-48 -left-24 -z-10 h-96 w-96 rounded-full bg-maize/15 blur-3xl" aria-hidden="true" />
      <div className="shell pb-14 pt-36 md:pb-20 md:pt-44">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="eyebrow mb-6 text-maize-200">
          {eyebrow || section?.label}
        </motion.p>
        <h1 className="max-w-[18ch] font-display text-display-md font-medium">
          <motion.span className="block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.05 }}>
            {title}
          </motion.span>
        </h1>
        {intro && (
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.15 }} className="mt-8 max-w-prose text-lg leading-relaxed text-white/75 md:text-xl">
            {intro}
          </motion.p>
        )}
        {children}
        {!!section?.children?.length && (
          <nav aria-label={`${section.label} pages`} className="-mx-1 mt-12 overflow-x-auto pb-1">
            <ul className="flex w-max gap-2 px-1">
              {section.children.map((c) => {
                const here = isActive(pathname, c.href);
                return (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      aria-current={here ? "page" : undefined}
                      className={cn(
                        "block whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors duration-300",
                        here ? "bg-white text-forest-900" : "text-white/75 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {c.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </section>
  );
}
