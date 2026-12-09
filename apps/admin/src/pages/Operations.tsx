import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Copy, Download, ExternalLink, FileText, KeyRound, Loader2, Lock, Plus, Replace, Search, ShieldAlert, ShieldCheck, Trash2, Unlock, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmtDateTime, inputCls } from "@/lib/api";
import { ROLE_LABEL, useCan, useUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { uploadFile, type MediaItem } from "@/components/MediaPicker";
import { Badge, Button, Card, Modal, PageTitle, useAction, useConfirm, useToast } from "@/components/ui";
import { ChangePasswordForm } from "./Auth";
import { COLLECTIONS } from "./Editor";

/* ------------------------------------------------------------------ media library */
type Usage = { entityType: string; entityId: number; type: string; title: string; live: boolean; inDraft: boolean };

export function MediaLibrary() {
  const can = useCan();
  const toast = useToast();
  const confirm = useConfirm();
  const qc = useQueryClient();
  const { exec, busy } = useAction();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"" | "image" | "document">("");
  const [cat, setCat] = useState("");
  const [sel, setSel] = useState<number | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [up, setUp] = useState<{ files: File[]; alt: string; category: string }>({ files: [], alt: "", category: "General" });
  const [uploading, setUploading] = useState(false);
  const list = useQuery({ queryKey: ["media", q, kind, cat], queryFn: () => api<{ results: MediaItem[]; count: number; categories: string[] }>(`/api/admin/media?pageSize=200&q=${encodeURIComponent(q)}&kind=${kind}&category=${encodeURIComponent(cat)}`) });
  const categories = list.data?.categories ?? [];
  const reload = () => qc.invalidateQueries({ queryKey: ["media"] });

  const doUpload = async () => {
    if (!up.files.length) return;
    const hasImage = up.files.some((f) => !/\.pdf$/i.test(f.name));
    if (hasImage && !up.alt.trim()) { toast("error", "Describe the image (alternative text) so screen-reader users understand it."); return; }
    setUploading(true);
    let ok = 0;
    for (const f of up.files) {
      const r = await uploadFile(f, { alt: up.alt, category: up.category });
      if (r.ok) ok++; else toast("error", `${f.name}: ${r.message}`);
    }
    setUploading(false);
    if (ok) { toast("ok", `${ok} file${ok > 1 ? "s" : ""} uploaded.`); setUploadOpen(false); setUp({ files: [], alt: "", category: "General" }); reload(); }
  };

  return (
    <>
      <PageTitle title="Media library" intro="Images are converted to fast web formats and resized automatically; location data in photos is removed. PDFs are checked for scripts and become public only while a published item uses them."
        actions={can("media.upload") && <Button variant="primary" onClick={() => setUploadOpen(true)}><Upload className="h-4 w-4" /> Upload</Button>} />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {([["", "All"], ["image", "Images"], ["document", "PDFs"]] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={kind === v} onClick={() => setKind(v)} className={"rounded-full px-3.5 py-1.5 text-sm " + (kind === v ? "bg-forest text-white" : "bg-white ring-1 ring-line")}>{l}</button>)}
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={inputCls + " lg:w-56"} aria-label="Category"><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="relative lg:ml-auto lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, title or description" aria-label="Search media" className={inputCls + " pl-9"} />
        </label>
      </div>
      {!list.data ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
            {list.data.results.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setSel(m.id)} className="group block w-full overflow-hidden rounded-2xl bg-white text-left ring-1 ring-line hover:ring-forest/40">
                  {m.kind === "image" ? <img src={m.thumb!} alt={m.alt} loading="lazy" className="aspect-square w-full bg-mist object-cover" /> : <span className="grid aspect-square w-full place-items-center bg-mist"><FileText className="h-10 w-10 text-forest" /></span>}
                  <span className="block truncate px-3 pt-2 text-sm text-forest-900">{m.title || m.name}</span>
                  <span className="block px-3 pb-2 text-xs text-sage">{m.category}{m.kind === "image" && !m.alt && <span className="text-[#a63d1e]"> · no alt text</span>}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-sage">{list.data.count} files</p>
        </>
      )}

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload files" footer={<><Button onClick={() => setUploadOpen(false)}>Cancel</Button><Button variant="primary" loading={uploading} disabled={!up.files.length} onClick={doUpload}>Upload</Button></>}>
        <div className="flex flex-col gap-4">
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" onChange={(e) => setUp((u) => ({ ...u, files: Array.from(e.target.files ?? []) }))} className="text-sm" />
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Alternative text (describe the image)</span>
            <input value={up.alt} onChange={(e) => setUp((u) => ({ ...u, alt: e.target.value }))} className={inputCls} placeholder="e.g. Farmers delivering maize cobs at a collection centre" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Category</span>
            <select value={up.category} onChange={(e) => setUp((u) => ({ ...u, category: e.target.value }))} className={inputCls}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <p className="text-xs text-sage">JPG, PNG, WebP or GIF images and PDF documents. Size limits are set in Settings.</p>
        </div>
      </Modal>
      {sel !== null && <MediaDetail id={sel} categories={categories} onClose={() => setSel(null)} onChanged={reload} />}
    </>
  );

  function MediaDetail({ id, categories, onClose, onChanged }: { id: number; categories: string[]; onClose: () => void; onChanged: () => void }) {
    const d = useQuery({ queryKey: ["media-item", id], queryFn: () => api<{ media: MediaItem & { usage: Usage[] } }>(`/api/admin/media/${id}`) });
    const m = d.data?.media;
    const [form, setForm] = useState({ alt: "", title: "", category: "" });
    const rep = useRef<HTMLInputElement>(null);
    useEffect(() => { if (m) setForm({ alt: m.alt, title: m.title, category: m.category }); }, [m]);
    const saveMeta = async () => { const r = await exec("meta", () => api(`/api/admin/media/${id}`, { method: "PATCH", body: form }), "Details saved."); if (r.ok) { d.refetch(); onChanged(); } };
    const replace = async (f?: File) => {
      if (!f) return;
      const c = await confirm({ title: "Replace this file?", body: "Every page that uses it shows the new file straight away. The change is recorded in the audit log.", confirm: "Replace" });
      if (!c.ok) return;
      const fd = new FormData(); fd.append("file", f);
      const r = await exec("replace", () => api(`/api/admin/media/${id}/replace`, { form: fd }), "File replaced.");
      if (rep.current) rep.current.value = "";
      if (r.ok) { d.refetch(); onChanged(); }
    };
    const del = async () => {
      const c = await confirm({ title: "Delete this file?", body: "It is removed permanently.", confirm: "Delete", danger: true });
      if (!c.ok) return;
      const r = await exec("delete", () => api(`/api/admin/media/${id}`, { method: "DELETE" }), "Deleted.");
      if (r.ok) { onClose(); onChanged(); }
    };
    return (
      <Modal open onClose={onClose} wide title={m ? m.title || m.name : "Loading…"}
        footer={m && (
          <>
            {can("media.delete") && <Button variant="danger" className="mr-auto" disabled={!!m.usage?.length} title={m.usage?.length ? "Remove it from the pages that use it first" : undefined} onClick={del} loading={busy === "delete"}><Trash2 className="h-4 w-4" /> Delete</Button>}
            {can("media.edit") && <><input ref={rep} type="file" className="hidden" accept={m.kind === "image" ? "image/*" : "application/pdf"} onChange={(e) => replace(e.target.files?.[0])} /><Button onClick={() => rep.current?.click()} loading={busy === "replace"}><Replace className="h-4 w-4" /> Replace file</Button></>}
            {can("media.edit") && <Button variant="primary" onClick={saveMeta} loading={busy === "meta"}>Save details</Button>}
          </>
        )}>
        {!m ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
          <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
            <div>
              {m.kind === "image" ? <img src={m.url} alt={m.alt} className="w-full rounded-2xl bg-mist" /> : <div className="grid aspect-[3/4] place-items-center rounded-2xl bg-mist"><FileText className="h-14 w-14 text-forest" /></div>}
              <p className="mt-3 text-xs text-sage">{m.name} · {(m.size / 1e6).toFixed(2)} MB{m.width ? ` · ${m.width}×${m.height}px` : ""} · version {m.version} · uploaded by {m.uploadedBy} {fmtDateTime(m.createdAt)}</p>
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-forest hover:underline">Open file <ExternalLink className="h-3.5 w-3.5" /></a>
            </div>
            <div className="flex flex-col gap-4">
              <fieldset disabled={!can("media.edit")} className="flex flex-col gap-4">
                {m.kind === "image" && <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Alternative text</span><textarea value={form.alt} onChange={(e) => setForm({ ...form, alt: e.target.value })} rows={2} className={inputCls} /></label>}
                <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Category</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
              </fieldset>
              <div>
                <p className="mb-2 text-sm font-medium text-forest-900">Where it’s used</p>
                {m.usage?.length ? (
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {m.usage.map((u) => {
                      const coll = Object.entries(COLLECTIONS).find(([, v]) => v.etype === u.entityType)?.[0];
                      return <li key={u.entityType + u.entityId} className="flex flex-wrap items-center gap-2"><Link to={`/${coll}/${u.entityId}`} className="text-forest hover:underline">{u.type}: {u.title}</Link>{u.live && <Badge tone="green">live</Badge>}{u.inDraft && <Badge tone="gold">in a draft</Badge>}</li>;
                    })}
                  </ul>
                ) : <p className="text-sm text-sage">Not used anywhere.{m.kind === "document" && " Not publicly accessible."}</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    );
  }
}

/* ------------------------------------------------------------------ users */
export function Users() {
  const me = useUser();
  const confirm = useConfirm();
  const toast = useToast();
  const { exec, busy } = useAction();
  const q = useQuery({ queryKey: ["users"], queryFn: () => api("/api/admin/users") });
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", roles: ["editor"] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [link, setLink] = useState<string | null>(null);
  const roles: { key: string; name: string; description: string; permissions: string[] }[] = q.data?.roles ?? [];

  const create = async () => {
    const r = await exec("create", () => api("/api/admin/users", { body: form }), `Account created for ${form.email}. Share the temporary password securely; they must change it and set up two-step sign-in at first sign-in.`);
    if (r.ok) { setCreating(false); setForm({ name: "", email: "", password: "", roles: ["editor"] }); setErrors({}); q.refetch(); } else setErrors(r.errors ?? {});
  };
  const patch = async (u: any, body: Record<string, unknown>, ok: string) => { const r = await exec("patch" + u.id, () => api(`/api/admin/users/${u.id}`, { method: "PATCH", body }), ok); if (r.ok) q.refetch(); };
  const toggleRole = (list: string[], k: string) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
  const genPassword = () => {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#%&*?";
    const b = new Uint32Array(18); crypto.getRandomValues(b);
    setForm((f) => ({ ...f, password: Array.from(b, (x) => a[x % a.length]).join("") + "7a!" }));
  };

  return (
    <>
      <PageTitle title="Users & roles" intro="Give each person the smallest role they need. Editors can’t publish; approvers can’t approve their own changes. Deactivated users are signed out immediately." actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add user</Button>} />
      {!q.data ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line text-left text-sage"><tr><th className="px-4 py-3 font-medium">Person</th><th className="px-4 py-3 font-medium">Roles</th><th className="px-4 py-3 font-medium">Security</th><th className="px-4 py-3 font-medium">Last sign-in</th><th className="px-4 py-3" /></tr></thead>
            <tbody className="divide-y divide-line">
              {q.data.results.map((u: any) => (
                <tr key={u.id} className={cn(!u.isActive && "bg-paper text-sage")}>
                  <td className="px-4 py-3"><p className="font-medium text-forest-900">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-sage">(you)</span>}</p><p className="text-xs text-sage">{u.email}</p></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {roles.map((r) => (
                        <button key={r.key} type="button" title={r.description} disabled={busy === "patch" + u.id}
                          onClick={() => { const next = toggleRole(u.roles, r.key); if (!next.length) { toast("error", "Every user needs at least one role."); return; } patch(u, { roles: next }, "Roles updated."); }}
                          className={cn("rounded-full px-2.5 py-1 text-xs ring-1", u.roles.includes(r.key) ? "bg-forest text-white ring-forest" : "bg-white text-sage ring-line hover:ring-forest/30")}>{r.name}</button>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {u.mfaEnabled ? <Badge tone="green"><ShieldCheck className="h-3 w-3" /> 2-step on</Badge> : <Badge tone="gold"><ShieldAlert className="h-3 w-3" /> not set up</Badge>}
                      {u.locked && <Badge tone="red"><Lock className="h-3 w-3" /> locked</Badge>}
                      {!u.isActive && <Badge>deactivated</Badge>}
                      {u.mustChangePassword && <Badge tone="blue">temporary password</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sage">{fmtDateTime(u.lastLogin)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1">
                      {u.locked && <Button variant="ghost" onClick={() => patch(u, { unlock: true }, "Unlocked.")}><Unlock className="h-4 w-4" /> Unlock</Button>}
                      <Button variant="ghost" onClick={async () => { const r = await exec("link", () => api(`/api/admin/users/${u.id}/reset-link`, { method: "POST" })); if (r.ok) setLink((r.data as any).url); }}><KeyRound className="h-4 w-4" /> Reset link</Button>
                      {u.mfaEnabled && <Button variant="ghost" onClick={async () => { const c = await confirm({ title: `Reset two-step sign-in for ${u.name}?`, body: "They will be signed out and must set up their authenticator app again.", confirm: "Reset", danger: true }); if (c.ok) { const r = await exec("mfa", () => api(`/api/admin/users/${u.id}/reset-mfa`, { method: "POST" }), "Two-step sign-in reset."); if (r.ok) q.refetch(); } }}>Reset 2-step</Button>}
                      {u.id !== me.id && <Button variant={u.isActive ? "danger" : "secondary"} onClick={async () => { if (u.isActive) { const c = await confirm({ title: `Deactivate ${u.name}?`, body: "They are signed out immediately and can’t sign in. Their history stays in the audit log.", confirm: "Deactivate", danger: true }); if (!c.ok) return; } patch(u, { isActive: !u.isActive }, u.isActive ? "Deactivated." : "Reactivated."); }}>{u.isActive ? "Deactivate" : "Reactivate"}</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {q.data && (
        <Card className="mt-6">
          <h2 className="mb-3 font-display text-lg text-forest-900">What each role can do</h2>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((r) => <li key={r.key} className="rounded-2xl bg-paper p-4"><p className="font-medium text-forest-900">{r.name}</p><p className="mt-1 text-sm text-sage">{r.description}</p><p className="mt-2 text-xs text-sage">{r.permissions.map((p) => q.data.permissions[p] ?? p).join(" · ")}</p></li>)}
          </ul>
        </Card>
      )}
      <Modal open={creating} onClose={() => setCreating(false)} title="Add a user" footer={<><Button onClick={() => setCreating(false)}>Cancel</Button><Button variant="primary" onClick={create} loading={busy === "create"}>Create account</Button></>}>
        <div className="flex flex-col gap-4">
          {(["name", "email"] as const).map((k) => (
            <label key={k} className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">{k === "name" ? "Full name" : "Work email"}</span>
              <input type={k === "email" ? "email" : "text"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inputCls} />{errors[k] && <span className="text-sm text-[#a63d1e]">{errors[k]}</span>}</label>
          ))}
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Temporary password</span>
            <div className="flex gap-2"><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls + " font-mono"} /><Button onClick={genPassword}>Generate</Button></div>
            {errors.password && <span className="text-sm text-[#a63d1e]">{errors.password}</span>}
            <span className="mt-1 block text-xs text-sage">They must change it at first sign-in. Share it through a separate channel (not in the same email as the address).</span></label>
          <div><p className="mb-1.5 text-sm font-medium text-forest-900">Roles</p>
            <div className="flex flex-wrap gap-1.5">{roles.map((r) => <button key={r.key} type="button" title={r.description} onClick={() => setForm({ ...form, roles: toggleRole(form.roles, r.key) })} className={cn("rounded-full px-3 py-1.5 text-sm ring-1", form.roles.includes(r.key) ? "bg-forest text-white ring-forest" : "bg-white ring-line")}>{r.name}</button>)}</div>
            {errors.roles && <span className="text-sm text-[#a63d1e]">{errors.roles}</span>}</div>
        </div>
      </Modal>
      <Modal open={!!link} onClose={() => setLink(null)} title="One-time reset link">
        <p className="text-sm text-sage">Valid for 24 hours and works once. Send it to the person directly.</p>
        <div className="mt-3 flex gap-2"><input readOnly value={link ?? ""} className={inputCls + " font-mono text-xs"} onFocus={(e) => e.target.select()} /><Button onClick={() => { navigator.clipboard?.writeText(link ?? ""); toast("ok", "Copied."); }}><Copy className="h-4 w-4" /></Button></div>
      </Modal>
    </>
  );
}

/* ------------------------------------------------------------------ audit */
export function Audit() {
  const [f, setF] = useState({ action: "", user: "", q: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<any>(null);
  const qs = new URLSearchParams({ ...f, page: String(page), detail: "1" }).toString();
  const q = useQuery({ queryKey: ["audit", qs], queryFn: () => api(`/api/admin/audit-logs?${qs}`) });
  const v = useQuery({ queryKey: ["audit-verify"], queryFn: () => api("/api/admin/audit-logs/verify") });
  const pages = q.data ? Math.max(1, Math.ceil(q.data.count / q.data.pageSize)) : 1;
  return (
    <>
      <PageTitle title="Audit log" intro="Every sign-in, edit, approval, publication, upload and setting change. Entries can’t be edited or deleted, and each is chained to the previous one so tampering is detectable." />
      {v.data && (v.data.ok
        ? <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-forest-50 px-3 py-1.5 text-sm text-forest"><CheckCircle2 className="h-4 w-4" /> Integrity check passed ({v.data.checked} entries)</p>
        : <p className="mb-4 rounded-xl bg-[#fbe9e4] p-3 text-sm text-[#a63d1e]">Integrity check FAILED at entry {v.data.brokenAt}. Contact IT security.</p>)}
      <div className="mb-4 grid gap-2 md:grid-cols-5">
        <select value={f.action} onChange={(e) => { setPage(1); setF({ ...f, action: e.target.value }); }} className={inputCls} aria-label="Action">
          <option value="">All actions</option>
          {[["security.", "Security & sign-in"], ["workflow.", "Approvals & publishing"], ["content.", "Content edits"], ["media.", "Media"], ["user.", "Users"], ["settings.", "Settings"], ["enquiry.", "Enquiries"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <input value={f.user} onChange={(e) => { setPage(1); setF({ ...f, user: e.target.value }); }} placeholder="User email" className={inputCls} />
        <input value={f.q} onChange={(e) => { setPage(1); setF({ ...f, q: e.target.value }); }} placeholder="Search summary" className={inputCls} />
        <input type="date" value={f.from} onChange={(e) => { setPage(1); setF({ ...f, from: e.target.value }); }} className={inputCls} aria-label="From" />
        <input type="date" value={f.to} onChange={(e) => { setPage(1); setF({ ...f, to: e.target.value }); }} className={inputCls} aria-label="To" />
      </div>
      {!q.data ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-sage"><tr><th className="px-4 py-3 font-medium">When</th><th className="px-4 py-3 font-medium">Who</th><th className="px-4 py-3 font-medium">Action</th><th className="px-4 py-3 font-medium">Summary</th><th className="px-4 py-3 font-medium">IP</th></tr></thead>
            <tbody className="divide-y divide-line">
              {q.data.results.map((a: any) => (
                <tr key={a.id} className={cn("hover:bg-paper/60", (a.before || a.after) && "cursor-pointer")} onClick={() => (a.before || a.after) && setOpen(a)}>
                  <td className="whitespace-nowrap px-4 py-2.5 text-sage">{fmtDateTime(a.at)}</td>
                  <td className="px-4 py-2.5">{a.user}</td>
                  <td className="px-4 py-2.5"><code className={cn("rounded px-1.5 py-0.5 text-xs", a.action.startsWith("security.") && /fail|lock|denied|blocked/.test(a.action) ? "bg-[#fbe9e4] text-[#a63d1e]" : "bg-paper")}>{a.action}</code></td>
                  <td className="px-4 py-2.5">{a.summary}{(a.before || a.after) && <span className="ml-2 text-xs text-forest">details</span>}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-sage">{a.ip}</td>
                </tr>
              ))}
              {!q.data.results.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-sage">No entries match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex items-center gap-2 text-sm text-sage">
        <Button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
        <span>Page {page} of {pages}{q.data ? ` · ${q.data.count} entries` : ""}</span>
        <Button disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} wide title={open?.summary ?? ""}>
        {open && <div className="grid gap-3 md:grid-cols-2">
          <pre className="max-h-[60vh] overflow-auto rounded-xl bg-paper p-3 text-xs"><b>Before</b>{"\n"}{JSON.stringify(open.before, null, 2)}</pre>
          <pre className="max-h-[60vh] overflow-auto rounded-xl bg-paper p-3 text-xs"><b>After</b>{"\n"}{JSON.stringify(open.after, null, 2)}</pre>
        </div>}
      </Modal>
    </>
  );
}

/* ------------------------------------------------------------------ enquiries */
export function Enquiries() {
  const can = useCan();
  const { exec } = useAction();
  const confirm = useConfirm();
  const [status, setStatus] = useState("");
  const q = useQuery({ queryKey: ["enquiries", status], queryFn: () => api(`/api/admin/enquiries?status=${status}`) });
  const [open, setOpen] = useState<number | null>(null);
  const cur = q.data?.results.find((e: any) => e.id === open);
  const [notes, setNotes] = useState("");
  useEffect(() => { setNotes(cur?.notes ?? ""); }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = async (body: Record<string, unknown>, ok = "Saved.") => { const r = await exec("p", () => api(`/api/admin/enquiries/${open}`, { method: "PATCH", body }), ok); if (r.ok) q.refetch(); };
  const tone: Record<string, any> = { new: "gold", in_progress: "blue", resolved: "green" };
  return (
    <>
      <PageTitle title="Enquiries" intro="Messages sent through the contact form. Resolved enquiries are deleted automatically after the retention period set in Settings."
        actions={can("enquiries.export") && <a href="/api/admin/enquiries/export" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-forest-900 ring-1 ring-line hover:ring-forest/40"><Download className="h-4 w-4" /> Export CSV</a>} />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {[["", "All"], ["new", "New"], ["in_progress", "In progress"], ["resolved", "Resolved"]].map(([v, l]) => <button key={v} type="button" aria-pressed={status === v} onClick={() => setStatus(v)} className={"rounded-full px-3.5 py-1.5 text-sm " + (status === v ? "bg-forest text-white" : "bg-white ring-1 ring-line")}>{l}</button>)}
      </div>
      {!q.data ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : !q.data.results.length ? <Card><p className="text-sage">No enquiries.</p></Card> : (
        <ul className="flex flex-col gap-2">
          {q.data.results.map((e: any) => (
            <li key={e.id}>
              <button type="button" onClick={() => setOpen(e.id)} className="flex w-full flex-col gap-1 rounded-2xl bg-white p-4 text-left ring-1 ring-line hover:ring-forest/30 md:flex-row md:items-center md:gap-4">
                <Badge tone={tone[e.status]}>{e.status.replace("_", " ")}</Badge>
                <span className="font-medium text-forest-900">{e.name}</span>
                <span className="text-sm text-sage">{e.topic}{e.organisation ? ` · ${e.organisation}` : ""}</span>
                <span className="truncate text-sm text-sage md:flex-1">{e.message}</span>
                <span className="text-xs text-sage">{fmtDateTime(e.createdAt)}{e.assignedName ? ` · ${e.assignedName}` : ""}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!cur} onClose={() => setOpen(null)} wide title={cur ? `${cur.topic} — ${cur.name}` : ""}
        footer={cur && can("enquiries.manage") && <>
          <Button variant="danger" className="mr-auto" onClick={async () => { const c = await confirm({ title: "Delete this enquiry?", body: "Use this for spam or at the sender’s request.", confirm: "Delete", danger: true }); if (c.ok) { const r = await exec("d", () => api(`/api/admin/enquiries/${cur.id}`, { method: "DELETE" }), "Deleted."); if (r.ok) { setOpen(null); q.refetch(); } } }}><Trash2 className="h-4 w-4" /> Delete</Button>
          <Button variant="primary" onClick={() => patch({ notes })}>Save notes</Button>
        </>}>
        {cur && (
          <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-sm text-sage"><a href={`mailto:${cur.email}`} className="text-forest hover:underline">{cur.email}</a>{cur.organisation ? ` · ${cur.organisation}` : ""} · {fmtDateTime(cur.createdAt)}</p>
              <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{cur.message}</p>
            </div>
            <fieldset disabled={!can("enquiries.manage")} className="flex flex-col gap-4">
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Status</span>
                <select value={cur.status} onChange={(e) => patch({ status: e.target.value }, "Status updated.")} className={inputCls}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Assigned to</span>
                <select value={cur.assignedTo ?? ""} onChange={(e) => patch({ assignedTo: e.target.value ? Number(e.target.value) : null }, "Assigned.")} className={inputCls}><option value="">Nobody</option>{q.data.assignees.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Internal notes</span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} className={inputCls} /></label>
            </fieldset>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ------------------------------------------------------------------ settings (system) */
const RULE_LABEL: Record<string, string> = { pages: "Pages", executives: "Executive Team", news: "News", products: "Products", partners: "Partners", reports: "Reports", navigation: "Navigation & footer", settings: "Site settings" };

export function SystemSettings() {
  const can = useCan();
  const { exec, busy } = useAction();
  const rules = useQuery({ queryKey: ["rules"], queryFn: () => api("/api/admin/approval-rules") });
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api("/api/admin/product-categories") });
  const [cat, setCat] = useState({ name: "", slug: "", pagePath: "", order: 0 });
  return (
    <>
      <PageTitle title="Settings" intro="Website-wide content (company details, footer, search defaults, upload limits) is edited like any other content and goes through approval." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg text-forest-900">Site content settings</h2>
          <p className="mt-1 text-sm text-sage">Company name and address, contact emails, social links, header button, footer statement, search-engine defaults, validation notes and upload limits.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/settings/1" className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-white">Edit site settings</Link><Link to="/navigation/1" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-forest-900 ring-1 ring-line">Edit navigation & footer</Link></div>
        </Card>
        <Card>
          <h2 className="font-display text-lg text-forest-900">Approval rules</h2>
          <p className="mt-1 text-sm text-sage">Which content needs an approver before it goes live. Only Super Admins can change this.</p>
          {!rules.data ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-sage" /> : (
            <ul className="mt-4 divide-y divide-line">
              {Object.entries(rules.data.rules as Record<string, boolean>).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{RULE_LABEL[k] ?? k}</span>
                  <label className="flex items-center gap-2"><span className="text-sage">{v ? "Approval required" : "Direct publishing"}</span>
                    <input type="checkbox" checked={v} disabled={!can("settings.manage") || busy === k} onChange={async (e) => { const r = await exec(k, () => api("/api/admin/approval-rules", { method: "PUT", body: { rules: { [k]: e.target.checked } } }), "Approval rule updated."); if (r.ok) rules.refetch(); }} className="h-4 w-4 accent-forest" /></label>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-display text-lg text-forest-900">Product categories</h2>
          <p className="mt-1 text-sm text-sage">Each category lists its products on the page at its address.</p>
          <table className="mt-4 w-full text-sm"><thead className="text-left text-sage"><tr><th className="py-2 font-medium">Name</th><th className="font-medium">Key</th><th className="font-medium">Page</th><th className="font-medium">Products</th></tr></thead>
            <tbody className="divide-y divide-line">{(cats.data?.results ?? []).map((c: any) => <tr key={c.id}><td className="py-2">{c.name}</td><td className="font-mono text-xs">{c.slug}</td><td className="font-mono text-xs">{c.pagePath}</td><td>{c.products}</td></tr>)}</tbody></table>
          {can("content.publish") && (
            <div className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
              <input value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} placeholder="Name" className={inputCls} />
              <input value={cat.slug} onChange={(e) => setCat({ ...cat, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="Key (e.g. animal-feed)" className={inputCls} />
              <input value={cat.pagePath} onChange={(e) => setCat({ ...cat, pagePath: e.target.value })} placeholder="Page address (e.g. /products/animal-feed)" className={inputCls} />
              <Button variant="primary" loading={busy === "cat"} onClick={async () => { const r = await exec("cat", () => api("/api/admin/product-categories", { body: cat }), "Category saved."); if (r.ok) { setCat({ name: "", slug: "", pagePath: "", order: 0 }); cats.refetch(); } }}>Add or update</Button>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ account */
export function Account() {
  const u = useUser();
  return (
    <>
      <PageTitle title="My account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg text-forest-900">{u.name}</h2>
          <p className="text-sm text-sage">{u.email}</p>
          <p className="mt-3 text-sm">Roles: {u.roles.map((r) => ROLE_LABEL[r] ?? r).join(", ")}</p>
          <p className="mt-1 text-sm">Two-step sign-in: {u.mfaEnabled ? "on" : "not set up"}</p>
          <p className="mt-1 text-sm text-sage">Last sign-in: {fmtDateTime(u.lastLogin)}</p>
          <p className="mt-4 text-xs text-sage">Lost your authenticator? Ask a Super Admin to reset your two-step sign-in.</p>
        </Card>
        <Card><h2 className="mb-4 font-display text-lg text-forest-900">Change password</h2><ChangePasswordForm /></Card>
      </div>
    </>
  );
}
