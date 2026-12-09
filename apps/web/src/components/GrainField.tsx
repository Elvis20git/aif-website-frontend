import { useEffect, useRef } from "react";

/**
 * Generative hero visual: rows of maize and sorghum stalks receding to a horizon,
 * swaying in a light wind and leaning toward the pointer.
 * A stand-in "living photograph" until hero video/photography is supplied; draws a single still frame under reduced motion.
 */
export function GrainField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let mouse = 0, mouseTarget = 0;
    type Stalk = { x: number; y: number; s: number; phase: number; len: number; kind: number; hue: number };
    let stalks: Stalk[] = [];

    // seeded random for a stable composition
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const build = () => {
      seed = 7;
      stalks = [];
      const horizon = h * 0.5;
      const rows = 22;
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1);
        const depth = Math.pow(t, 1.7);
        const y = horizon + (h - horizon + 40) * depth;
        const s = 0.18 + depth * 1.25;
        const gap = 12 + s * 26;
        for (let x = -40 + rand() * gap; x < w + 40; x += gap * (0.75 + rand() * 0.5)) {
          stalks.push({ x, y: y + rand() * 6 * s, s, phase: rand() * Math.PI * 2, len: (52 + rand() * 46) * s, kind: rand() < 0.72 ? 0 : 1, hue: rand() });
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(performance.now());
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      // sun glow
      const g = ctx.createRadialGradient(w * 0.78, h * 0.42, 0, w * 0.78, h * 0.42, Math.max(w, h) * 0.55);
      g.addColorStop(0, "rgba(245, 205, 120, 0.42)");
      g.addColorStop(0.35, "rgba(227, 167, 47, 0.12)");
      g.addColorStop(1, "rgba(227, 167, 47, 0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

      // distant ridge
      ctx.fillStyle = "rgba(6, 28, 19, 0.55)";
      ctx.beginPath(); ctx.moveTo(0, h * 0.52);
      for (let x = 0; x <= w; x += 24) ctx.lineTo(x, h * 0.5 - Math.sin(x * 0.004 + 1.3) * 18 - Math.sin(x * 0.011) * 7);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      const tt = time * 0.001;
      mouse += (mouseTarget - mouse) * 0.04;
      for (const st of stalks) {
        const gust = Math.sin(tt * 0.9 + st.x * 0.006) * 0.5 + Math.sin(tt * 2.1 + st.phase) * 0.18;
        const lean = (gust * 0.22 + mouse * 0.25) * Math.min(1, st.s);
        const tipX = st.x + Math.sin(lean) * st.len;
        const tipY = st.y - Math.cos(lean) * st.len;
        const cx = st.x + Math.sin(lean * 0.4) * st.len * 0.5;
        const cy = st.y - st.len * 0.55;
        const a = Math.min(1, 0.22 + st.s * 0.65);

        ctx.strokeStyle = `rgba(${120 + st.hue * 40}, ${165 + st.hue * 25}, ${120}, ${a * 0.75})`;
        ctx.lineWidth = Math.max(0.6, 1.6 * st.s);
        ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.quadraticCurveTo(cx, cy, tipX, tipY); ctx.stroke();

        // leaf
        if (st.s > 0.5) {
          ctx.strokeStyle = `rgba(110, 160, 115, ${a * 0.55})`;
          ctx.beginPath();
          const lx = st.x + (tipX - st.x) * 0.35, ly = st.y + (tipY - st.y) * 0.35;
          ctx.moveTo(lx, ly);
          ctx.quadraticCurveTo(lx + 18 * st.s, ly - 10 * st.s, lx + 30 * st.s + lean * 20, ly + 6 * st.s);
          ctx.stroke();
        }

        // grain head: maize tassel/cob (kind 0) or sorghum panicle (kind 1)
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(lean);
        if (st.kind === 0) {
          ctx.fillStyle = `rgba(236, 185, 79, ${a})`;
          ctx.beginPath(); ctx.ellipse(0, -5 * st.s, 2.6 * st.s, 7.5 * st.s, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(196, 120, 40, ${a * 0.9})`;
          for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc((k % 2 ? 1.6 : -1.6) * st.s, -k * 2.6 * st.s, 1.9 * st.s, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }
    };

    const loop = (t: number) => { if (visible) draw(t); raf = requestAnimationFrame(loop); };

    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") mouseTarget = (e.clientX / window.innerWidth - 0.5) * 2; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (!reduce) { raf = requestAnimationFrame(loop); window.addEventListener("pointermove", onMove, { passive: true }); }

    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", onMove); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
