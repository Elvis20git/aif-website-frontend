import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";

/** Prototype-only control: show or hide validation flags and image-slot labels. Remove for production. */
export function NotesToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    try { const v = localStorage.getItem("aif-notes"); if (v === "off") setOn(false); } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("hide-notes", !on);
    try { localStorage.setItem("aif-notes", on ? "on" : "off"); } catch {}
  }, [on]);
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      aria-pressed={on}
      aria-label={`Validation notes ${on ? "on" : "off"}`}
      className="fixed z-40 inline-flex items-center gap-2 rounded-full bg-ink/90 p-3 md:px-4 md:py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-white shadow-menu backdrop-blur transition-colors hover:bg-ink"
      style={{ left: "max(16px, env(safe-area-inset-left, 0px))", bottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}
    >
      {on ? <Eye className="h-4 w-4 text-maize" /> : <EyeOff className="h-4 w-4" />}
      <span className="hidden md:inline">Validation notes {on ? "on" : "off"}</span>
    </button>
  );
}
