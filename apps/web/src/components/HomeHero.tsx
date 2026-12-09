import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { GrainField } from "./GrainField";
import { Cta } from "./Cta";

const ease = [0.22, 1, 0.36, 1] as const;
type Props = { eyebrow?: string; lines: string[]; intro?: string; cta1: { label?: string; href: string }; cta2: { label?: string; href: string } };

export function HomeHero({ eyebrow, lines, intro, cta1, cta2 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fieldY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[640px] flex-col overflow-hidden bg-forest-950 text-white md:min-h-[min(92svh,960px)]">
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#05170f_0%,#0e3a2c_46%,#164c3a_62%,#082419_100%)]" aria-hidden="true" />
      <motion.div style={{ y: fieldY }} className="absolute inset-0 -z-10">
        <GrainField className="h-full w-full" />
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-forest-950 via-forest-950/60 to-transparent" aria-hidden="true" />

      <motion.div style={{ y: textY, opacity: fade }} className="shell flex flex-1 flex-col justify-end pb-16 pt-36 md:pb-24">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }} className="eyebrow mb-8 flex items-center gap-3 text-maize-200">
          <span className="h-px w-10 bg-maize" aria-hidden="true" />
          {eyebrow}
        </motion.p>
        <h1 className="font-display text-display-lg font-semibold" aria-label={lines.join(" ")}>
          {lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
              <motion.span
                className={"block " + (i % 2 === 1 ? "text-maize" : "")}
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease, delay: 0.15 + i * 0.09 }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-10 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.6 }} className="max-w-md text-lg leading-relaxed text-white/80">
            {intro}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.72 }} className="flex flex-wrap gap-3">
            {cta1.label && <Cta href={cta1.href} variant="light">{cta1.label}</Cta>}
            {cta2.label && <Cta href={cta2.href} variant="ghost-light">{cta2.label}</Cta>}
          </motion.div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="absolute bottom-6 right-[max(20px,env(safe-area-inset-right))] hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/50 md:flex">
        Scroll <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
      </motion.div>
    </section>
  );
}
