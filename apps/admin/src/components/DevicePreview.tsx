import { ExternalLink, Monitor, RefreshCw, Smartphone, Tablet } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const SIZES = { desktop: { w: "100%", icon: Monitor, label: "Desktop" }, tablet: { w: "820px", icon: Tablet, label: "Tablet" }, mobile: { w: "390px", icon: Smartphone, label: "Mobile" } } as const;

/** Renders the real public website components with the editor's unsaved data, at desktop, tablet or phone width. */
export function DevicePreview({ url, path, onRefresh, loading }: { url: string | null; path: string; onRefresh: () => void; loading?: boolean }) {
  const [size, setSize] = useState<keyof typeof SIZES>("desktop");
  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-sage">Preview · not live</p>
          <p className="truncate font-mono text-sm text-forest-900">{path}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-white p-1 ring-1 ring-line" role="group" aria-label="Device size">
            {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((k) => {
              const S = SIZES[k];
              return (
                <button key={k} type="button" aria-pressed={size === k} onClick={() => setSize(k)} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm", size === k ? "bg-forest text-white" : "text-forest-900 hover:bg-paper")}>
                  <S.icon className="h-4 w-4" /> <span className="hidden sm:inline">{S.label}</span>
                </button>
              );
            })}
          </div>
          <button type="button" onClick={onRefresh} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-line" aria-label="Refresh preview with the latest edits"><RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} /></button>
          {url && <a href={url} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-line" aria-label="Open preview in a new tab"><ExternalLink className="h-4 w-4" /></a>}
        </div>
      </div>
      <div className="flex min-h-[70svh] flex-1 justify-center overflow-hidden rounded-3xl bg-mist p-3 ring-1 ring-line">
        {url ? <iframe key={url} src={url} title="Website preview" className="h-full min-h-[68svh] rounded-2xl bg-white shadow-lift transition-[width] duration-500" style={{ width: SIZES[size].w, maxWidth: "100%" }} />
          : <p className="self-center text-sm text-sage">{loading ? "Preparing preview…" : "No preview to show yet — see the message above."}</p>}
      </div>
    </div>
  );
}
