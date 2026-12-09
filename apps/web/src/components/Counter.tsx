import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const fmt = (n: number, d: number) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Renders the final value at rest (SSR, no-JS, thumbnails), counts up the first time it scrolls into view. */
export function Counter({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);
  const armed = useRef(false);

  useEffect(() => {
    if (reduce || armed.current) return;
    if (!inView) { setN(0); return; }
    armed.current = true;
    const c = animate(0, value, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setN });
    return () => c.stop();
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className="tabular" aria-label={`${prefix}${fmt(value, decimals)}${suffix}`}>
      <span aria-hidden="true">
        {prefix}
        {fmt(n, decimals)}
        <span className="text-maize">{suffix}</span>
      </span>
    </span>
  );
}
