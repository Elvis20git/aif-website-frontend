import { cn } from "@/lib/cn";

/** Marks content awaiting validation. Hidden when “Validation notes” are toggled off (see NotesToggle). */
export function Pending({ source, note, className, tone = "light" }: { source?: string; note?: string; className?: string; tone?: "light" | "dark" }) {
  const tip = [source && `Source: ${source}`, note].filter(Boolean).join(" — ");
  return (
    <span
      className={cn(
        "proto-note group/pending relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.12em]",
        tone === "light" ? "border-maize-600/40 bg-maize-100 text-maize-700" : "border-maize/40 bg-maize/10 text-maize-200",
        className
      )}
      tabIndex={tip ? 0 : undefined}
      title={tip || undefined}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      Pending validation
      {tip && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-30 mt-2 hidden w-64 max-w-[70vw] rounded-lg bg-ink p-3 text-left font-sans text-xs normal-case tracking-normal text-white shadow-menu group-hover/pending:block group-focus/pending:block"
        >
          {tip}
        </span>
      )}
    </span>
  );
}
