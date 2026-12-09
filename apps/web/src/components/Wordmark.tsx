/**
 * Typographic placeholder wordmark. Replace with the official AIF logo SVG
 * (public/brand/aif-logo.svg) once supplied — see CONTENT-VALIDATION.md.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={"flex items-center gap-3 " + (className ?? "")}>
      <span className="font-display text-[26px] font-bold leading-none tracking-[-0.04em]">AIF</span>
      <span className="hidden h-7 w-px bg-current opacity-25 sm:block" aria-hidden="true" />
      <span className="hidden font-display text-[13px] font-medium leading-[1.05] tracking-tight sm:block">
        Africa Improved
        <br />
        Foods
      </span>
    </span>
  );
}
