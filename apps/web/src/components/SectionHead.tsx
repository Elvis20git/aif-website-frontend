import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

export function SectionHead({ eyebrow, title, children, aside, className, dark = false }: { eyebrow?: string; title: ReactNode; children?: ReactNode; aside?: ReactNode; className?: string; dark?: boolean }) {
  return (
    <Reveal className={cn("mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className={cn("eyebrow mb-4", dark ? "text-maize-200" : "text-sage")}>{eyebrow}</p>}
        <h2 className={cn("font-display text-display-sm font-medium", dark ? "text-white" : "text-forest-900")}>{title}</h2>
        {children && <div className={cn("mt-5 text-lg leading-relaxed", dark ? "text-white/75" : "text-sage")}>{children}</div>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </Reveal>
  );
}
