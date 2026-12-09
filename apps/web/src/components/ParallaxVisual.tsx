import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Visual, type Tone } from "./Visual";
import { cn } from "@/lib/cn";

/** Image slot whose contents drift slightly slower than the page. */
export function ParallaxVisual({ label, tone, src, className }: { label: string; tone?: Tone; src?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
        <Visual label={label} tone={tone} src={src} className="h-full w-full" showLabel={false} />
      </motion.div>
      {!src && (
        <span className="proto-note pointer-events-none absolute left-4 top-4 max-w-[calc(100%-2rem)] rounded-full bg-black/35 px-3 py-1.5 font-mono text-[10px] uppercase leading-snug tracking-[0.12em] text-white/90 backdrop-blur-sm">
          Photo needed · {label}
        </span>
      )}
    </div>
  );
}
