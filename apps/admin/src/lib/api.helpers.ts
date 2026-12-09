export const fmtDateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" }) : "—";
export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: iso.length === 10 ? "UTC" : "Africa/Kigali" }) : "—";
export const inputCls = "w-full rounded-xl bg-white px-3.5 py-2.5 text-[15px] ring-1 ring-line transition-shadow placeholder:text-sage/60 focus:outline-none focus:ring-2 focus:ring-forest disabled:bg-paper";
