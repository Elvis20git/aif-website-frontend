import { ArrowDown, ArrowUp, ChevronDown, FileText, ImagePlus, Plus, Trash2, Wand2, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Field } from "@aif/shared";
import { emptyValue, slugify } from "@aif/shared";
import { MediaPicker, useMedia } from "./MediaPicker";
import { RichEditor } from "./RichEditor";
import { Button, inputCls } from "./ui";

type Props = { f: Field; value: any; onChange: (v: any) => void; path: string; errors: Record<string, string>; disabled?: boolean; ctx?: { title?: string; setTitle?: (t: string) => void; type?: string } };

const id = (p: string) => "f-" + p.replace(/[^\w]/g, "-");

export function FieldRow({ f, children, path, errors, inline }: { f: Field; children: React.ReactNode; path: string; errors: Record<string, string>; inline?: boolean }) {
  const err = errors[path];
  return (
    <div className={cn("flex flex-col gap-1.5", inline && "flex-row items-center justify-between gap-4")}>
      <label htmlFor={id(path)} className="text-sm font-medium text-forest-900">
        {f.label}{f.required && <span className="text-[#a63d1e]"> *</span>}
      </label>
      {children}
      {f.help && !inline && <p className="text-xs text-sage">{f.help}</p>}
      {err && <p className="text-sm text-[#a63d1e]" role="alert">{err}</p>}
    </div>
  );
}

function MediaField({ value, onChange, kind, path, disabled }: { value: any; onChange: (v: any) => void; kind: "image" | "document"; path: string; disabled?: boolean }) {
  const { byId } = useMedia();
  const [open, setOpen] = useState(false);
  const m = byId(value?.mediaId);
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-line">
      {value?.mediaId ? (
        kind === "image" ? (
          <img src={m?.thumb ?? ""} alt={m?.alt ?? ""} className="h-20 w-28 rounded-xl bg-mist object-cover" />
        ) : (
          <span className="flex items-center gap-2 text-sm"><FileText className="h-5 w-5 text-forest" />{m?.title || m?.name || `File #${value.mediaId}`}</span>
        )
      ) : (
        <span className="text-sm text-sage">{kind === "image" ? "No image chosen" : "No file chosen"}</span>
      )}
      {m && kind === "image" && <span className="min-w-0 flex-1 truncate text-xs text-sage">{m.alt || <em>No alternative text — add it in the media library</em>}</span>}
      <div className="ml-auto flex gap-2">
        <Button id={id(path)} disabled={disabled} onClick={() => setOpen(true)}>{value?.mediaId ? "Change" : "Choose"}</Button>
        {value?.mediaId && <Button disabled={disabled} variant="ghost" onClick={() => onChange(null)} aria-label="Remove"><X className="h-4 w-4" /></Button>}
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} kind={kind} onPick={(ms) => ms[0] && onChange({ mediaId: ms[0].id })} />
    </div>
  );
}

function ImagesField({ value, onChange, path, disabled }: { value: any[]; onChange: (v: any) => void; path: string; disabled?: boolean }) {
  const { byId } = useMedia();
  const [open, setOpen] = useState(false);
  const list = Array.isArray(value) ? value : [];
  const move = (i: number, d: number) => { const n = [...list]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); };
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-line">
      {list.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {list.map((v, i) => {
            const m = byId(v.mediaId);
            return (
              <li key={v.mediaId + "-" + i} className="relative overflow-hidden rounded-xl bg-mist">
                <img src={m?.thumb ?? ""} alt={m?.alt ?? ""} className="aspect-[4/3] w-full object-cover" />
                <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
                  <span className="flex gap-1">
                    <button type="button" disabled={disabled || i === 0} onClick={() => move(i, -1)} aria-label="Move earlier" className="grid h-7 w-7 place-items-center rounded-full bg-white/90 disabled:opacity-40"><ArrowUp className="h-3.5 w-3.5 -rotate-90" /></button>
                    <button type="button" disabled={disabled || i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move later" className="grid h-7 w-7 place-items-center rounded-full bg-white/90 disabled:opacity-40"><ArrowDown className="h-3.5 w-3.5 -rotate-90" /></button>
                  </span>
                  <button type="button" disabled={disabled} onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove" className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-[#a63d1e]"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Button id={id(path)} disabled={disabled} onClick={() => setOpen(true)}><ImagePlus className="h-4 w-4" /> Add images</Button>
      <MediaPicker open={open} multiple onClose={() => setOpen(false)} onPick={(ms) => onChange([...list, ...ms.map((m) => ({ mediaId: m.id }))])} />
    </div>
  );
}

function ListField({ f, value, onChange, path, errors, disabled }: Props) {
  const list: any[] = Array.isArray(value) ? value : [];
  const [openIdx, setOpenIdx] = useState<number | null>(list.length ? null : null);
  const blank = () => Object.fromEntries((f.fields ?? []).map((s) => [s.name, emptyValue(s)]));
  const set = (i: number, v: any) => onChange(list.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => { const n = [...list]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); setOpenIdx(i + d); };
  return (
    <div className="flex flex-col gap-2">
      {list.map((item, i) => {
        const open = openIdx === i;
        const hasErr = Object.keys(errors).some((k) => k.startsWith(`${path}.${i}.`));
        const title = String(item?.[f.itemLabel ?? ""] ?? "") || `Item ${i + 1}`;
        return (
          <div key={i} className={cn("rounded-2xl bg-white ring-1", hasErr ? "ring-[#a63d1e]/50" : "ring-line")}>
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setOpenIdx(open ? null : i)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-sage transition-transform", open && "rotate-180")} />
                <span className="truncate text-[15px] text-forest-900">{title}</span>
              </button>
              <button type="button" disabled={disabled || i === 0} onClick={() => move(i, -1)} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-full hover:bg-paper disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" disabled={disabled || i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-full hover:bg-paper disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" disabled={disabled} onClick={() => { onChange(list.filter((_, j) => j !== i)); setOpenIdx(null); }} aria-label={`Remove ${title}`} className="grid h-8 w-8 place-items-center rounded-full text-[#a63d1e] hover:bg-[#fbe9e4]"><Trash2 className="h-4 w-4" /></button>
            </div>
            {open && (
              <div className="grid gap-4 border-t border-line p-4 md:grid-cols-2">
                {(f.fields ?? []).map((s) => (
                  <div key={s.name} className={["textarea", "paragraphs", "image", "richtext", "strings"].includes(s.type) ? "md:col-span-2" : ""}>
                    <FieldInput f={s} value={item?.[s.name]} onChange={(v) => set(i, { ...item, [s.name]: v })} path={`${path}.${i}.${s.name}`} errors={errors} disabled={disabled} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div><Button disabled={disabled} onClick={() => { onChange([...list, blank()]); setOpenIdx(list.length); }}><Plus className="h-4 w-4" /> Add {f.itemLabel === "title" || f.itemLabel === "name" ? "item" : "row"}</Button></div>
    </div>
  );
}

function LinkField({ value, onChange, path, disabled }: { value: any; onChange: (v: any) => void; path: string; disabled?: boolean }) {
  const v = value ?? { label: "", href: "" };
  const set = (k: "label" | "href", x: string) => {
    const n = { ...v, [k]: x };
    onChange(!n.label && !n.href ? null : n);
  };
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input id={id(path)} disabled={disabled} value={v.label ?? ""} onChange={(e) => set("label", e.target.value)} placeholder="Button text" className={inputCls} aria-label="Button text" />
      <input disabled={disabled} value={v.href ?? ""} onChange={(e) => set("href", e.target.value)} placeholder="/page-address or https://…" className={inputCls + " font-mono text-sm"} aria-label="Link address" />
    </div>
  );
}

export function FieldInput(props: Props) {
  const { f, value, onChange, path, errors, disabled, ctx } = props;
  const common = { id: id(path), disabled, "aria-invalid": !!errors[path] };
  let control: React.ReactNode;
  switch (f.type) {
    case "text": case "url":
      control = <input {...common} type={f.type === "url" ? "url" : "text"} value={value ?? ""} maxLength={f.max} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "slug":
      control = (
        <div className="flex gap-2">
          <input {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className={inputCls + " font-mono text-sm"} />
          <Button disabled={disabled || !ctx?.title} onClick={() => onChange(slugify(ctx?.title ?? ""))} title="Generate from title"><Wand2 className="h-4 w-4" /> From title</Button>
        </div>
      );
      break;
    case "textarea":
      control = <textarea {...common} value={value ?? ""} rows={4} maxLength={f.max} onChange={(e) => onChange(e.target.value)} className={inputCls + " resize-y"} />;
      break;
    case "paragraphs":
      control = <textarea {...common} value={(Array.isArray(value) ? value : []).join("\n\n")} rows={8} onChange={(e) => onChange(e.target.value.split(/\n[ \t]*\n/))} className={inputCls + " resize-y leading-relaxed"} />;
      break;
    case "strings":
      control = <textarea {...common} value={(Array.isArray(value) ? value : []).join("\n")} rows={Math.min(8, Math.max(3, (value?.length ?? 0) + 1))} onChange={(e) => onChange(e.target.value.split("\n"))} className={inputCls + " resize-y"} placeholder="One per line" />;
      break;
    case "number":
      control = <input {...common} type="number" step="any" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className={inputCls + " max-w-[12rem] tabular"} />;
      break;
    case "date":
      control = <input {...common} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls + " max-w-[14rem]"} />;
      break;
    case "boolean":
      return (
        <div className="flex flex-col gap-1">
          <label htmlFor={id(path)} className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
            <span className="text-sm font-medium text-forest-900">{f.label}</span>
            <span className="relative">
              <input {...common} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
              <span className="block h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-forest peer-focus-visible:ring-2 peer-focus-visible:ring-maize" />
              <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
            </span>
          </label>
          {f.help && <p className="px-1 text-xs text-sage">{f.help}</p>}
        </div>
      );
    case "select":
      control = (
        <select {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          <option value="">{f.required ? "Choose…" : "None"}</option>
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    case "image": case "document":
      control = <MediaField value={value} onChange={onChange} kind={f.type} path={path} disabled={disabled} />;
      break;
    case "images":
      control = <ImagesField value={value} onChange={onChange} path={path} disabled={disabled} />;
      break;
    case "richtext":
      control = <RichEditor id={id(path)} value={value} onChange={onChange} allowWordImport={ctx?.type === "news"} />;
      break;
    case "list":
      control = <ListField {...props} />;
      break;
    case "link":
      control = <LinkField value={value} onChange={onChange} path={path} disabled={disabled} />;
      break;
  }
  return <FieldRow f={f} path={path} errors={errors}>{control}</FieldRow>;
}
