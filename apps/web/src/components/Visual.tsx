import Image from "@/lib/image";
import { cn } from "@/lib/cn";

export type Tone = "forest" | "maize" | "sage" | "earth" | "deep";

const tones: Record<Tone, string> = {
  forest: "bg-[radial-gradient(120%_90%_at_80%_10%,#2f7a5c_0%,#164c3a_38%,#082419_100%)]",
  maize: "bg-[radial-gradient(120%_90%_at_20%_15%,#f7d98c_0%,#e3a72f_40%,#9a6a0e_100%)]",
  sage: "bg-[radial-gradient(120%_90%_at_75%_20%,#b9cdbf_0%,#6f9584_45%,#2e4a3d_100%)]",
  earth: "bg-[radial-gradient(120%_90%_at_30%_10%,#d9b98a_0%,#9b7247_45%,#4a3320_100%)]",
  deep: "bg-[radial-gradient(120%_90%_at_50%_0%,#1b5642_0%,#0e3a2c_40%,#05170f_100%)]",
};

/**
 * Image slot. Pass `src` (e.g. "/images/plant.jpg") to show real AIF photography via next/image.
 * Without `src` it renders an art-directed placeholder that names the photo the slot needs.
 */
export function Visual({
  label,
  tone = "forest",
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  showLabel = true,
  position,
  contain = false,
}: {
  label: string;
  tone?: Tone;
  src?: string;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  showLabel?: boolean;
  /** CSS object-position for cropping, e.g. "50% 30%" */
  position?: string;
  /** Show the whole image (e.g. a packshot) instead of cropping */
  contain?: boolean;
}) {
  return (
    <div className={cn("group/visual relative isolate overflow-hidden", className)}>
      <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover/visual:scale-[1.04] group-hover:scale-[1.04]">
        {src ? (
          <Image src={src} alt={alt ?? label} fill sizes={sizes} priority={priority} className={contain ? "object-contain" : "object-cover"} style={position ? { objectPosition: position } : undefined} />
        ) : (
          <div className={cn("grain absolute inset-0", tones[tone])} role="img" aria-label={`Image placeholder: ${label}`}>
            {/* field-row contour lines */}
            <div className="absolute inset-0 opacity-[0.16] [background-image:repeating-radial-gradient(ellipse_140%_60%_at_50%_120%,transparent_0_22px,rgba(255,255,255,0.9)_22px_23px)]" />
            <div className="absolute -right-1/4 -top-1/3 h-[80%] w-[80%] rounded-full bg-white/10 blur-3xl" />
          </div>
        )}
      </div>
      {!src && showLabel && (
        <div className="proto-note pointer-events-none absolute left-4 top-4 max-w-[calc(100%-2rem)]">
          <span className="inline-block rounded-full bg-black/35 px-3 py-1.5 font-mono text-[10px] uppercase leading-snug tracking-[0.12em] text-white/90 backdrop-blur-sm">
            Photo needed · {label}
          </span>
        </div>
      )}
    </div>
  );
}
