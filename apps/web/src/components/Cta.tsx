import Link from "@/lib/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type Variant = "primary" | "light" | "ghost" | "ghost-light";

const styles: Record<Variant, string> = {
  primary: "bg-forest text-white before:bg-forest-600",
  light: "bg-maize text-forest-950 before:bg-maize-200",
  ghost: "border border-forest/25 text-forest before:bg-forest/[0.06]",
  "ghost-light": "border border-white/35 text-white before:bg-white/10",
};

export function Cta({ href, children, variant = "primary", className }: { href: string; children: ReactNode; variant?: Variant; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center gap-3 overflow-hidden rounded-full py-3.5 pl-6 pr-5 text-[15px] font-medium transition-[transform,box-shadow] duration-300 ease-out",
        "before:absolute before:inset-0 before:-z-0 before:origin-left before:scale-x-0 before:transition-transform before:duration-500 before:ease-out hover:before:scale-x-100 focus-visible:before:scale-x-100 active:scale-[0.98]",
        styles[variant],
        className
      )}
    >
      <span className="relative">{children}</span>
      <span className="relative grid h-6 w-6 place-items-center overflow-hidden">
        <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-6" aria-hidden="true" />
        <ArrowRight className="absolute h-4 w-4 -translate-x-6 transition-transform duration-500 ease-out group-hover:translate-x-0" aria-hidden="true" />
      </span>
    </Link>
  );
}

export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2 font-medium", className)}>
      <span className="link-underline">{children}</span>
      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}
