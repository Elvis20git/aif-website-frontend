import type { Stat } from "@/lib/types";
import { Counter } from "./Counter";
import { Pending } from "./Pending";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/cn";

export function StatGrid({ stats, dark = false, className }: { stats: Stat[]; dark?: boolean; className?: string }) {
  const cols = stats.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <dl className={cn("grid gap-px overflow-hidden sm:grid-cols-2", cols, dark ? "bg-white/10" : "bg-line", className)}>
      {stats.map((s, i) => (
        <Reveal key={s.id} delay={i * 0.08} className={cn("flex flex-col gap-4 p-6 md:p-8", dark ? "bg-forest-800" : "bg-paper")}>
          <dd className={cn("order-1 font-display text-[clamp(3rem,6vw,4.75rem)] font-semibold leading-none tracking-[-0.04em]", dark ? "text-white" : "text-forest")}>
            <Counter value={s.value} decimals={s.decimals ?? undefined} prefix={s.prefix} suffix={s.suffix} />
          </dd>
          <dt className={cn("order-2 max-w-[22ch] text-[15px] leading-snug", dark ? "text-white/75" : "text-sage")}>{s.label}</dt>
          {s.pending && <Pending className="order-3 self-start" source={s.source} note={s.note} tone={dark ? "dark" : "light"} />}
        </Reveal>
      ))}
    </dl>
  );
}
