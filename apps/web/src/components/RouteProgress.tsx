import { cn } from "@/lib/cn";

interface Props {
  active: boolean;
}

/**
 * 2px maize progress bar fixed to the top of the viewport, shown while a navigation fetch is in flight.
 * Uses CSS animation with motion-safe: so reduced-motion users see a static bar instead.
 */
export function RouteProgress({ active }: Props) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] overflow-hidden",
        "transition-opacity duration-300",
        active ? "opacity-100" : "opacity-0"
      )}
    >
      <div
        className={cn(
          "h-full w-full bg-maize",
          active && "motion-safe:w-[45%] motion-safe:[animation:route-progress_1.5s_ease-in-out_infinite]"
        )}
      />
    </div>
  );
}
