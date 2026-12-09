import Image from "@/lib/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
type Img = { src: string; alt: string };
import { cn } from "@/lib/cn";

/** Swipeable photo slider with arrows, thumbnails, counter and keyboard support. No autoplay. */
export function ImageSlider({ images, label = "Photo gallery" }: { images: Img[]; label?: string }) {
  const [[i, dir], set] = useState<[number, number]>([0, 0]);
  const go = (n: number) => set([(n + images.length) % images.length, n > i ? 1 : -1]);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(i + 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(i - 1);
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} className="not-prose">
      <div
        className="group relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-forest-900 md:aspect-[16/10]"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={i}
            custom={dir}
            initial={{ x: dir >= 0 ? "100%" : "-100%", opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir >= 0 ? "-30%" : "30%", opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            drag={images.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${images.length}`}
          >
            <Image src={images[i].src} alt={images[i].alt} fill sizes="(min-width: 1024px) 896px, 100vw" className="pointer-events-none select-none object-cover" draggable={false} />
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo" className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest-900 shadow-lift backdrop-blur transition-all duration-300 hover:scale-105 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next photo" className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest-900 shadow-lift backdrop-blur transition-all duration-300 hover:scale-105 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-black/45 px-3 py-1 font-mono text-xs text-white tabular backdrop-blur" aria-live="polite">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((im, n) => (
            <button
              key={im.src}
              type="button"
              onClick={() => go(n)}
              aria-label={`Show photo ${n + 1}`}
              aria-current={n === i ? "true" : undefined}
              className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded-xl transition-all duration-300", n === i ? "ring-2 ring-maize ring-offset-2 ring-offset-paper" : "opacity-60 hover:opacity-100")}
            >
              <Image src={im.src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <p className="mt-3 text-sm text-sage">{images[i].alt}</p>
    </section>
  );
}
