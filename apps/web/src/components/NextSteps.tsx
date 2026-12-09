import Link from "@/lib/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function NextSteps({ items, title = "Keep exploring" }: { items: { label: string; href: string; body: string }[]; title?: string }) {
  return (
    <section aria-labelledby="next-steps" className="border-t border-line bg-paper py-20 md:py-24">
      <div className="shell">
        <h2 id="next-steps" className="eyebrow mb-8 text-sage">{title}</h2>
        <Reveal>
          <ul className={`grid gap-4 ${items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {items.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="group flex h-full flex-col justify-between gap-10 rounded-3xl bg-white p-7 ring-1 ring-line transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lift hover:ring-forest/20">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-forest-900">{it.label}</h3>
                    <p className="mt-2 text-sage">{it.body}</p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-forest-50 text-forest transition-colors duration-500 group-hover:bg-forest group-hover:text-white">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
