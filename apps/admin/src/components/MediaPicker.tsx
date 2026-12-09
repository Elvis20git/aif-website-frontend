import { FileText, Loader2, Search, Upload } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button, Modal, inputCls, useToast } from "./ui";
import { api } from "@/lib/api";

export type MediaItem = { id: number; kind: "image" | "document"; name: string; title: string; alt: string; category: string; width: number | null; height: number | null; size: number; thumb: string | null; url: string; version: number; createdAt: string; uploadedBy: string };

/** Shared cache of the media library for pickers and thumbnails. */
const Ctx = createContext<{ items: MediaItem[]; reload: () => Promise<void>; byId: (id?: number | null) => MediaItem | undefined }>({ items: [], reload: async () => {}, byId: () => undefined });
export const useMedia = () => useContext(Ctx);

export function MediaProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const reload = useCallback(async () => {
    const r = await api<{ results: MediaItem[] }>("/api/admin/media?pageSize=200").catch(() => null);
    if (r) setItems(r.results);
  }, []);
  useEffect(() => { reload(); }, [reload]);
  const byId = useCallback((id?: number | null) => items.find((m) => m.id === id), [items]);
  return <Ctx.Provider value={{ items, reload, byId }}>{children}</Ctx.Provider>;
}

export async function uploadFile(file: File, meta: Record<string, string> = {}) {
  const fd = new FormData();
  fd.append("file", file);
  Object.entries(meta).forEach(([k, v]) => fd.append(k, v));
  try {
    const r = await api<{ results: MediaItem[] }>("/api/admin/media", { form: fd });
    return { ok: true, media: r.results[0] } as { ok: boolean; message?: string; media?: MediaItem };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? "Upload failed." } as { ok: boolean; message?: string; media?: MediaItem };
  }
}

export function MediaPicker({ open, onClose, onPick, kind = "image", multiple = false }: { open: boolean; onClose: () => void; onPick: (items: MediaItem[]) => void; kind?: "image" | "document"; multiple?: boolean }) {
  const { items, reload } = useMedia();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [alt, setAlt] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setSel([]); setQ(""); reload(); } }, [open, reload]);

  const list = items.filter((m) => m.kind === kind && (!q || `${m.name} ${m.title} ${m.alt} ${m.category}`.toLowerCase().includes(q.toLowerCase())));
  const toggle = (id: number) => setSel((s) => (multiple ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));

  const onUpload = async (f: File | undefined) => {
    if (!f) return;
    if (kind === "image" && !alt.trim()) { toast("error", "Describe the image (alternative text) before uploading."); return; }
    setBusy(true);
    const r = await uploadFile(f, { alt, category: kind === "document" ? "Reports" : "General" });
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    if (!r.ok || !r.media) { toast("error", r.message ?? "Upload failed."); return; }
    toast("ok", "Uploaded.");
    await reload();
    setAlt("");
    setSel((s) => (multiple ? [...s, r.media!.id] : [r.media!.id]));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={kind === "image" ? (multiple ? "Choose images" : "Choose an image") : "Choose a PDF document"}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!sel.length} onClick={() => { onPick(sel.map((id) => items.find((m) => m.id === id)!).filter(Boolean)); onClose(); }}>{multiple ? `Add ${sel.length || ""} selected` : "Use selected"}</Button></>}
    >
      <div className="mb-5 grid gap-3 rounded-2xl bg-paper p-4 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-2 sm:flex-row">
          {kind === "image" && <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Alternative text for the new image (required)" className={inputCls} aria-label="Alternative text for the new image" />}
          <input ref={fileRef} type="file" accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "application/pdf"} className="hidden" onChange={(e) => onUpload(e.target.files?.[0])} />
          <Button variant="gold" loading={busy} onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Upload new</Button>
        </div>
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className={inputCls + " pl-9"} aria-label="Search media" />
        </label>
      </div>
      {!items.length ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-sage" /> : list.length === 0 ? <p className="text-sm text-sage">No files match.</p> : kind === "image" ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => toggle(m.id)} aria-pressed={sel.includes(m.id)} className={cn("group block w-full overflow-hidden rounded-2xl text-left ring-2 transition", sel.includes(m.id) ? "ring-maize" : "ring-transparent hover:ring-line")}>
                                <img src={m.thumb!} alt={m.alt} className="aspect-square w-full bg-mist object-cover" loading="lazy" />
                <span className="block truncate px-2 py-1.5 text-xs text-sage">{m.title || m.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-line rounded-2xl ring-1 ring-line">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => toggle(m.id)} aria-pressed={sel.includes(m.id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left", sel.includes(m.id) ? "bg-maize-100" : "hover:bg-paper")}>
                <FileText className="h-5 w-5 text-forest" /><span className="flex-1 truncate">{m.title || m.name}</span><span className="text-xs text-sage">{(m.size / 1e6).toFixed(1)} MB</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
