import type { CSSProperties } from "react";
import { cn } from "./cn";

/**
 * Drop-in for the old next/image. CMS images are stored in three widths (480/960/1600 px WebP);
 * the srcset is derived from the URL so the browser downloads the smallest file that fits.
 */
const MEDIA = /^\/media\/img\/(\d+)\/w\d+\.webp(\?v=\d+)?$/;

export function srcSetFor(src?: string) {
  const m = src?.match(MEDIA);
  if (!m) return undefined;
  return [480, 960, 1600].map((w) => `/media/img/${m[1]}/w${w}.webp${m[2] ?? ""} ${w}w`).join(", ");
}

export default function Image({ src, alt, fill, sizes, priority, className, style, draggable, width, height }: {
  src: string; alt: string; fill?: boolean; sizes?: string; priority?: boolean; className?: string; style?: CSSProperties; draggable?: boolean; width?: number; height?: number;
}) {
  return (
    <img
      src={src}
      srcSet={srcSetFor(src)}
      sizes={srcSetFor(src) ? sizes ?? "100vw" : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      // @ts-expect-error fetchpriority is valid HTML; React 18 types don't know it yet
      fetchpriority={priority ? "high" : undefined}
      draggable={draggable}
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
      style={style}
    />
  );
}
