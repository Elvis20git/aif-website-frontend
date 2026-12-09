import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive, ArchiveRestore, CheckCircle2, ChevronDown, Copy, Eye, EyeOff, GitCompare, GripVertical, History, Loader2, Plus, Power, Rocket,
  RotateCcw, Save, Send, Trash2, Undo, XCircle, ArrowUp, ArrowDown, LayoutTemplate, X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SECTION_TYPES, emptySection, type Field } from "@aif/shared";
import { api, fmtDate, fmtDateTime } from "@/lib/api";
import { useCan } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { FieldInput } from "@/components/Fields";
import { MediaProvider } from "@/components/MediaPicker";
import { DevicePreview } from "@/components/DevicePreview";
import { Badge, Button, Card, Modal, StatusBadges, useAction, useConfirm } from "@/components/ui";

export const COLLECTIONS: Record<string, { etype: string; label: string; singular: string; intro: string }> = {
  pages: { etype: "page", label: "Pages", singular: "page", intro: "Every page is a stack of sections. Add, remove, reorder or hide sections, and edit their text and images. Changes go live only after approval." },
  news: { etype: "news", label: "News", singular: "article", intro: "Write articles, import Word documents and schedule publication. A future publication date keeps an approved article hidden until that day." },
  executives: { etype: "executive", label: "Executive Team", singular: "executive", intro: "Profiles shown on the Executive Team page. Deactivate a profile to remove it from the website without deleting it." },
  products: { etype: "product", label: "Products", singular: "product", intro: "Institutional and consumer products. Categories decide which product page each appears on." },
  partners: { etype: "partner", label: "Partners", singular: "partner", intro: "Shareholders and programme partners on the Partners page and the homepage banner." },
  reports: { etype: "report", label: "Reports", singular: "report", intro: "Annual, ESG and impact reports with their PDF and cover. The first report is featured on the Annual Report page." },
  navigation: { etype: "navigation", label: "Navigation & footer", singular: "navigation", intro: "The main menu (with sub-pages) and the two footer link columns." },
  settings: { etype: "settings", label: "Site settings", singular: "settings", intro: "Company details, contact emails, social links, footer, search-engine defaults and upload limits." },
};

type Detail = {
  id: number; entityType: string; title: string; data: Record<string, any>; live: Record<string, any> | null;
  state: { status: string; workflow: string; pendingVersion: number | null; approvalId: number | null; submittedBy: string | null; submittedAt: string | null; note: string };
  everPublished: boolean; path: string; fields: Field[]; singleton: boolean; requiresApproval: boolean; selfBlocked: boolean;
  revisions: { id: number; version: number; status: string; author: string; note: string; createdAt: string }[];
};

const statusTone: Record<string, any> = { published: "green", in_review: "blue", rejected: "red", draft: "gold", restored: "gold", superseded: "grey", approved: "green" };
const WIDE = ["textarea", "paragraphs", "richtext", "list", "image", "images", "document", "strings", "link"];

export function EditorRoute({ coll: fixed, id: fixedId }: { coll?: string; id?: string }) {
  const params = useParams();
  const coll = fixed ?? params.coll!;
  const id = fixedId ?? params.id;
  const isNew = id === "new";
  const meta = COLLECTIONS[coll];
  const schema = useQuery({ queryKey: ["schema"], queryFn: () => api("/api/admin/schema"), staleTime: 300_000 });
  const detail = useQuery({ queryKey: ["entity", coll, id], queryFn: () => api<Detail>(`/api/admin/${coll}/${id}`), enabled: !isNew && !!meta });
  if (!meta) return <p className="text-sage">Unknown section.</p>;
  if (isNew) {
    if (!schema.data) return <Loader2 className="h-6 w-6 animate-spin text-sage" />;
    const fields = schema.data.entities[meta.etype].fields as Field[];
    const blank: Record<string, any> = Object.fromEntries(fields.map((f) => [f.name, f.type === "boolean" ? false : f.type === "list" || f.type === "images" || f.type === "paragraphs" || f.type === "strings" ? [] : f.type === "number" || f.type === "image" || f.type === "document" || f.type === "link" ? null : ""]));
    if (meta.etype === "page") Object.assign(blank, { sections: [{ type: "page_hero", visible: true, data: emptySection("page_hero") }], template: "standard" });
    if (meta.etype === "news") Object.assign(blank, { publishDate: new Date().toISOString().slice(0, 10), body: { type: "doc", content: [{ type: "paragraph" }] } });
    return <MediaProvider><Editor coll={coll} detail={null} fields={fields} initial={blank} /></MediaProvider>;
  }
  if (detail.isError) return <p className="rounded-2xl bg-[#fbe9e4] p-4 text-[#7a2c15]">{(detail.error as Error).message}</p>;
  if (!detail.data) return <Loader2 className="h-6 w-6 animate-spin text-sage" />;
  return <MediaProvider><Editor key={`${coll}-${detail.data.id}`} coll={coll} detail={detail.data} fields={detail.data.fields} initial={detail.data.data} /></MediaProvider>;
}

function Editor({ coll, detail: d, fields, initial }: { coll: string; detail: Detail | null; fields: Field[]; initial: Record<string, any> }) {
  const meta = COLLECTIONS[coll];
  const nav = useNavigate();
  const qc = useQueryClient();
  const can = useCan();
  const confirm = useConfirm();
  const { exec, busy } = useAction();
  const [data, setData] = useState<Record<string, any>>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [compare, setCompare] = useState<Detail["revisions"][number] | null>(null);
  const [preview, setPreview] = useState(false);
  const dirty = JSON.stringify(data) !== saved;
  const st = d?.state;
  // When the server copy changes (after a save, approval, restore…), adopt it unless the user has unsaved edits.
  const initialJson = JSON.stringify(initial);
  useEffect(() => {
    if (!dirty || initialJson === JSON.stringify(data)) { setData(JSON.parse(initialJson)); setSaved(initialJson); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialJson]);
  const archived = st?.status === "archived";
  const ro = !can("content.edit") || archived;
  const isPage = meta.etype === "page";
  const hasDraft = !!st && st.workflow !== "clean";

  useEffect(() => {
    const warn = (ev: BeforeUnloadEvent) => { if (dirty) { ev.preventDefault(); ev.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["entity", coll] });
    qc.invalidateQueries({ queryKey: ["list", coll] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["approvals"] });
  };

  const showErrors = (errs: Record<string, string> = {}) => {
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) setTimeout(() => document.getElementById("f-" + first.replace(/[^\w]/g, "-"))?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };

  const save = async (): Promise<boolean> => {
    const body = { data: JSON.parse(JSON.stringify(data)), baseVersion: d?.revisions[0]?.version ?? 0 };
    const r = d
      ? await exec("save", () => api(`/api/admin/${coll}/${d.id}`, { method: "PUT", body }), "Draft saved. The website is unchanged until it’s approved.")
      : await exec("save", () => api<{ id: number }>(`/api/admin/${coll}`, { body }), "Created as a draft.");
    if (!r.ok) { showErrors(r.errors); return false; }
    setErrors({});
    setSaved(JSON.stringify(data));
    if (!d) nav(`/${coll}/${(r.data as any).id}`, { replace: true });
    refresh();
    return true;
  };
  const needSaved = async () => (dirty || !d ? await save() : true);
  const act = async (action: string, body: Record<string, unknown> = {}, ok?: string) => {
    const r = await exec(action, () => api(`/api/admin/${coll}/${d!.id}/${action}`, { body }), ok);
    if (r.ok) refresh();
    return r.ok;
  };

  const submit = async () => {
    if (!(await needSaved())) return;
    const c = await confirm({ title: "Submit for approval?", body: "An approver will review these changes. Until then the website keeps showing the current published version.", confirm: "Submit", input: { label: "Note for the approver (optional)" } });
    if (c.ok) act("submit", { note: c.text }, "Submitted for approval.");
  };
  const approve = async () => {
    const c = await confirm({ title: "Approve and publish?", body: "These changes go live on the website immediately (articles with a future date stay hidden until that date).", confirm: "Approve and publish", input: { label: "Comment (optional)" } });
    if (c.ok) act("approve", { comment: c.text }, "Approved and published.");
  };
  const reject = async () => {
    const c = await confirm({ title: "Request changes", body: "The item goes back to the editor with your comment. Nothing changes on the website.", confirm: "Send back", input: { label: "What needs to change?", required: true } });
    if (c.ok) act("reject", { comment: c.text }, "Sent back to the editor.");
  };
  const publish = async () => {
    if (!(await needSaved())) return;
    const c = await confirm({ title: "Publish now?", body: "These changes go live on the website immediately.", confirm: "Publish" });
    if (c.ok) act("publish", {}, "Published.");
  };
  const danger = async (title: string, body: string, label: string, action: string, ok: string, then?: () => void) => {
    const c = await confirm({ title, body, confirm: label, danger: true });
    if (!c.ok) return;
    if (action === "delete") {
      const r = await exec("delete", () => api(`/api/admin/${coll}/${d!.id}`, { method: "DELETE" }), ok);
      if (r.ok) { refresh(); then?.(); }
      return;
    }
    if (await act(action, {}, ok)) then?.();
  };
  const restore = async (rid: number, v: number) => {
    const c = await confirm({ title: `Restore version ${v}?`, body: "A copy of this version becomes the new draft. It still has to be approved before it goes live.", confirm: "Restore as draft" });
    if (!c.ok) return;
    const r = await exec("restore", () => api(`/api/admin/revisions/${rid}/restore`, { method: "POST" }), `Version ${v} restored as a draft.`);
    if (r.ok) refresh();
  };

  const title = d?.singleton ? meta.label : String(data.title ?? data.name ?? "") || `New ${meta.singular}`;
  const ctx = { type: meta.etype, title: data.title, setTitle: (t: string) => setData((x) => (x.title ? x : { ...x, title: t })) };
  const scheduled = meta.etype === "news" && st?.status === "published" && String(d?.live?.publishDate ?? "") > new Date().toISOString().slice(0, 10);
  const detailFields = fields.filter((f) => !(isPage && f.name === "sections"));

  return (
    <div className="grid gap-8 2xl:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <div className="mb-6">
          <p className="eyebrow text-sage">{meta.label}</p>
          <h1 className="mt-1 font-display text-3xl font-medium text-forest-900 md:text-4xl">{title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {st ? <StatusBadges pub={st.status} wf={st.workflow} scheduled={scheduled} /> : <Badge tone="gold">New, not saved</Badge>}
            {dirty && <Badge tone="gold">Unsaved edits</Badge>}
            {ro && !archived && <Badge>Read only</Badge>}
            {d && <span className="font-mono text-xs text-sage">{d.path}</span>}
          </div>
          {st?.workflow === "rejected" && st.note && <div className="mt-4 rounded-2xl bg-[#fbe9e4] p-4 text-sm text-[#7a2c15]"><strong>Changes requested:</strong> {st.note}</div>}
          {st?.workflow === "in_review" && (
            <div className="mt-4 rounded-2xl bg-[#e6eef8] p-4 text-sm text-[#1f4f86]">
              Submitted by <strong>{st.submittedBy}</strong> on {fmtDateTime(st.submittedAt)}{st.note ? <> — “{st.note}”</> : null}. Editing it now withdraws it from review.
            </div>
          )}
        </div>

        <form onSubmit={(ev) => { ev.preventDefault(); save(); }} className="flex flex-col gap-6" aria-label={`Edit ${title}`}>
          {isPage && (
            <SectionsEditor sections={data.sections ?? []} onChange={(s) => setData((x) => ({ ...x, sections: s }))} errors={errors} disabled={ro} />
          )}
          <Card>
            <h2 className="mb-5 font-display text-lg text-forest-900">{isPage ? "Page settings and search engines" : d?.singleton ? "Details" : "Details"}</h2>
            <fieldset disabled={ro} className="grid gap-5 md:grid-cols-2">
              {detailFields.map((f) => (
                <div key={f.name} className={WIDE.includes(f.type) ? "md:col-span-2" : ""}>
                  {isPage && f.name === "slug" && data.template === "home"
                    ? <p className="text-sm text-sage">This is the homepage; its address is always “/”.</p>
                    : <FieldInput f={f} value={data[f.name]} onChange={(v) => setData((x) => ({ ...x, [f.name]: v }))} path={f.name} errors={errors} disabled={ro} ctx={ctx} />}
                </div>
              ))}
            </fieldset>
          </Card>
        </form>
      </div>

      <aside className="flex flex-col gap-4 xl:sticky xl:top-24 xl:max-h-[calc(100svh-7rem)] xl:self-start xl:overflow-y-auto">
        <Card className="flex flex-col gap-2.5">
          <h2 className="mb-1 font-display text-lg text-forest-900">Publishing</h2>
          {can("content.edit") && !archived && <Button variant="primary" onClick={save} loading={busy === "save"} disabled={!dirty && !!d}><Save className="h-4 w-4" /> Save draft</Button>}
          <Button onClick={() => setPreview(true)}><Eye className="h-4 w-4" /> Preview (desktop & mobile)</Button>
          {d && can("content.submit") && hasDraft && (st!.workflow === "draft" || st!.workflow === "rejected") && <Button onClick={submit} loading={busy === "submit"}><Send className="h-4 w-4" /> Submit for approval</Button>}
          {d && can("content.publish") && !d.requiresApproval && hasDraft && st!.workflow !== "in_review" && <Button variant="gold" onClick={publish} loading={busy === "publish"}><Rocket className="h-4 w-4" /> Publish changes</Button>}
          {st?.workflow === "in_review" && can("content.approve") && !d!.selfBlocked && (
            <div className="flex gap-2">
              <Button variant="gold" className="flex-1" onClick={approve} loading={busy === "approve"}><CheckCircle2 className="h-4 w-4" /> Approve</Button>
              <Button className="flex-1" onClick={reject} loading={busy === "reject"}><XCircle className="h-4 w-4" /> Reject</Button>
            </div>
          )}
          {st?.workflow === "in_review" && can("content.approve") && d!.selfBlocked && <p className="rounded-xl bg-paper p-3 text-xs text-sage">You edited or submitted these changes, so another approver must review them.</p>}
          {d && <p className="text-xs text-sage">{d.requiresApproval ? "This content needs approval before it goes live." : "Approval is not required for this content type."}</p>}

          {d && !d.singleton && (
            <div className="mt-2 flex flex-wrap gap-2 border-t border-line pt-4">
              {hasDraft && d.everPublished && st!.status !== "draft" && can("content.edit") && <Button variant="ghost" onClick={() => danger("Discard unpublished changes?", "The editor goes back to the published version. The discarded draft stays in the version history.", "Discard", "discard", "Changes discarded.")}><Undo className="h-4 w-4" /> Discard changes</Button>}
              {st!.status === "published" && (can("content.publish") || can("content.approve")) && data.template !== "home" && <Button variant="ghost" onClick={() => danger(meta.etype === "executive" ? "Deactivate this profile?" : "Take offline?", "It disappears from the website immediately. You can put it back online later.", meta.etype === "executive" ? "Deactivate" : "Take offline", "unpublish", "Taken offline.")}><EyeOff className="h-4 w-4" /> {meta.etype === "executive" ? "Deactivate" : "Take offline"}</Button>}
              {st!.status === "unpublished" && (can("content.publish") || can("content.approve")) && <Button variant="ghost" onClick={async () => act("republish", {}, "Back online.")}><Power className="h-4 w-4" /> Put back online</Button>}
              {!archived && can("content.archive") && data.template !== "home" && <Button variant="ghost" onClick={() => danger("Archive this item?", "It is removed from the website and kept in the archive.", "Archive", "archive", "Archived.")}><Archive className="h-4 w-4" /> Archive</Button>}
              {archived && can("content.archive") && <Button variant="ghost" onClick={async () => act("unarchive", {}, "Restored from the archive (offline).")}><ArchiveRestore className="h-4 w-4" /> Restore from archive</Button>}
              {st!.status !== "published" && can("content.delete") && data.template !== "home" && <Button variant="danger" onClick={() => danger("Delete permanently?", "This removes the item and its version history. The deletion is recorded in the audit log.", "Delete", "delete", "Deleted.", () => nav(`/${coll}`))}><Trash2 className="h-4 w-4" /> Delete</Button>}
            </div>
          )}
        </Card>

        {d && d.revisions.length > 0 && (
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg text-forest-900"><History className="h-4 w-4" /> Version history</h2>
            <ol className="flex max-h-[26rem] flex-col gap-1 overflow-y-auto">
              {d.revisions.map((r) => (
                <li key={r.id} className="rounded-xl px-2 py-2 hover:bg-paper">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm text-forest-900">v{r.version}</span>
                    <Badge tone={statusTone[r.status] ?? "grey"}>{r.status.replace("_", " ")}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-sage">{r.author} · {fmtDateTime(r.createdAt)}</p>
                  {r.note && <p className="mt-0.5 text-xs italic text-sage">“{r.note}”</p>}
                  <div className="mt-1 flex gap-1">
                    <button type="button" onClick={() => setCompare(r)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-forest hover:bg-white"><GitCompare className="h-3.5 w-3.5" /> Compare</button>
                    {can("content.edit") && !archived && <button type="button" onClick={() => restore(r.id, r.version)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-forest hover:bg-white"><RotateCcw className="h-3.5 w-3.5" /> Restore</button>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        )}
      </aside>

      <Modal open={!!compare} onClose={() => setCompare(null)} wide title={compare ? `Version ${compare.version} compared with the editor` : ""}>
        {compare && <RevisionCompare rid={compare.id} fields={fields} current={data} />}
      </Modal>
      {preview && <PreviewDrawer etype={meta.etype} id={d?.id ?? null} data={data} onClose={() => setPreview(false)} onErrors={showErrors} />}
    </div>
  );
}

/* ------------------------------------------------------------------ live preview */
function PreviewDrawer({ etype, id, data, onClose, onErrors }: { etype: string; id: number | null; data: any; onClose: () => void; onErrors: (e: Record<string, string>) => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const latest = useRef(data);
  latest.current = data;
  const reportErrors = useRef(onErrors);
  reportErrors.current = onErrors;
  const load = useCallback(async () => {
    setLoading(true); setErr(null);
    try {
      const r = await api<{ url: string; path: string }>("/api/admin/preview", { body: { entityType: etype, entityId: id, data: JSON.parse(JSON.stringify(latest.current)) } });
      setUrl(r.url); setPath(r.path);
    } catch (e: any) {
      setUrl(null); setErr(e.message); reportErrors.current(e.errors ?? {});
    } finally { setLoading(false); }
  }, [etype, id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-paper p-4 md:p-6" role="dialog" aria-modal="true" aria-label="Preview">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl text-forest-900">Preview of your edits</h2>
        <Button onClick={onClose}><X className="h-4 w-4" /> Close preview</Button>
      </div>
      {err && <p className="mb-3 rounded-xl bg-[#fbe9e4] p-3 text-sm text-[#7a2c15]">{err}</p>}
      <div className="min-h-0 flex-1"><DevicePreview url={url} path={path} onRefresh={load} loading={loading} /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ comparison */
function show(v: any): string {
  if (v == null || v === "") return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (Array.isArray(v)) return v.map((x) => (typeof x === "object" && x ? (x.mediaId ? `[image #${x.mediaId}]` : x.type && x.data ? `▸ ${SECTION_TYPES[x.type]?.label ?? x.type}${x.visible === false ? " (hidden)" : ""}: ${show(x.data).slice(0, 400)}` : Object.values(x).filter((y) => typeof y === "string" || typeof y === "number").join(" · ")) : String(x))).join("\n");
  if (typeof v === "object") {
    if (v.mediaId) return `[file #${v.mediaId}]`;
    if (v.type === "doc") { const out: string[] = []; const walk = (n: any) => { if (n.text) out.push(n.text); n.content?.forEach(walk); if (["paragraph", "heading", "listItem"].includes(n.type)) out.push("\n"); }; walk(v); return out.join("").replace(/\n+/g, "\n").trim(); }
    if ("label" in v && "href" in v) return `${v.label} → ${v.href}`;
    return Object.entries(v).filter(([, y]) => y !== "" && y != null && y !== false && !(Array.isArray(y) && !y.length)).map(([k, y]) => `${k}: ${typeof y === "object" ? show(y) : y}`).join("\n");
  }
  return String(v);
}

export function Diff({ fields, a, b, labels = ["Before", "After"] }: { fields: Field[]; a: any; b: any; labels?: [string, string] }) {
  const all = [...fields, ...(b?.sections !== undefined && !fields.some((f) => f.name === "sections") ? [{ name: "sections", label: "Sections", type: "list" } as Field] : [])];
  const rows = all.map((f) => ({ f, x: show(a?.[f.name]), y: show(b?.[f.name]) })).filter((r) => r.x !== r.y);
  if (!rows.length) return <p className="text-sage">No differences.</p>;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-sage">{rows.length} field{rows.length > 1 ? "s" : ""} differ.</p>
      {rows.map(({ f, x, y }) => (
        <div key={f.name} className="rounded-2xl ring-1 ring-line">
          <p className="border-b border-line px-4 py-2 text-sm font-medium text-forest-900">{f.label}</p>
          <div className="grid md:grid-cols-2">
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words bg-[#fbe9e4]/50 p-4 font-sans text-sm text-ink/80"><span className="eyebrow mb-1 block text-[10px] text-[#a63d1e]">{labels[0]}</span>{x}</pre>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words bg-forest-50/60 p-4 font-sans text-sm text-ink/80"><span className="eyebrow mb-1 block text-[10px] text-forest">{labels[1]}</span>{y}</pre>
          </div>
        </div>
      ))}
    </div>
  );
}

function RevisionCompare({ rid, fields, current }: { rid: number; fields: Field[]; current: any }) {
  const q = useQuery({ queryKey: ["revision", rid], queryFn: () => api(`/api/admin/revisions/${rid}`) });
  if (!q.data) return <Loader2 className="h-6 w-6 animate-spin text-sage" />;
  return <Diff fields={fields} a={q.data.data} b={current} labels={[`Version ${q.data.version}`, "Editor now"]} />;
}

/* ------------------------------------------------------------------ visual page builder */
type Sec = { id?: number; type: string; visible: boolean; data: Record<string, any> };

function sectionSummary(s: Sec) {
  const d = s.data ?? {};
  const t = d.title || d.heading || d.statement || (Array.isArray(d.lines) ? d.lines.join(" ") : "") || d.eyebrow || d.text || "";
  return String(t).slice(0, 90);
}

function SectionsEditor({ sections, onChange, errors, disabled }: { sections: Sec[]; onChange: (s: Sec[]) => void; errors: Record<string, string>; disabled?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const confirm = useConfirm();
  const set = (i: number, s: Sec) => onChange(sections.map((x, j) => (j === i ? s : x)));
  const move = (i: number, to: number) => {
    if (to < 0 || to >= sections.length) return;
    const n = [...sections]; const [x] = n.splice(i, 1); n.splice(to, 0, x); onChange(n);
    setOpen((o) => (o === i ? to : o));
  };
  const remove = async (i: number) => {
    const c = await confirm({ title: "Remove this section?", body: "It disappears from the page once the change is approved. You can bring it back from the version history.", confirm: "Remove section", danger: true });
    if (c.ok) { onChange(sections.filter((_, j) => j !== i)); setOpen(null); }
  };
  const duplicate = (i: number) => { const n = [...sections]; n.splice(i + 1, 0, JSON.parse(JSON.stringify({ ...sections[i], id: undefined }))); onChange(n); };
  const add = (type: string, at: number) => {
    const n = [...sections]; n.splice(at, 0, { type, visible: true, data: emptySection(type) }); onChange(n); setAdding(null); setOpen(at);
  };
  const errIn = (i: number) => Object.keys(errors).some((k) => k.startsWith(`sections.${i}.`));

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg text-forest-900"><LayoutTemplate className="h-5 w-5" /> Page sections</h2>
        <p className="text-xs text-sage">Drag to reorder, or use the arrows. Hidden sections stay in the page but aren’t shown.</p>
      </div>
      <ol className="flex flex-col gap-2">
        {sections.map((s, i) => {
          const spec = SECTION_TYPES[s.type];
          const isOpen = open === i;
          return (
            <li
              key={i}
              draggable={!disabled && !isOpen}
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (dragIdx !== null && dragIdx !== i) move(dragIdx, i); setDragIdx(null); }}
              className={cn("rounded-2xl bg-white ring-1 transition-shadow", errIn(i) ? "ring-[#a63d1e]/60" : "ring-line", dragIdx === i && "opacity-50", !s.visible && "bg-paper")}
            >
              <div className="flex items-center gap-1.5 px-2 py-2">
                {!disabled && <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-sage/60" aria-hidden="true" />}
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="font-mono text-xs text-sage tabular">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-forest-900">{spec?.label ?? s.type}{!s.visible && <span className="ml-2 text-xs font-normal text-sage">(hidden)</span>}</span>
                    <span className="block truncate text-xs text-sage">{sectionSummary(s) || spec?.description}</span>
                  </span>
                  <ChevronDown className={cn("ml-auto h-4 w-4 shrink-0 text-sage transition-transform", isOpen && "rotate-180")} />
                </button>
                {!disabled && (
                  <span className="flex shrink-0 items-center">
                    <IconBtn label={s.visible ? "Hide section" : "Show section"} on={() => set(i, { ...s, visible: !s.visible })}>{s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</IconBtn>
                    <IconBtn label="Move up" disabled={i === 0} on={() => move(i, i - 1)}><ArrowUp className="h-4 w-4" /></IconBtn>
                    <IconBtn label="Move down" disabled={i === sections.length - 1} on={() => move(i, i + 1)}><ArrowDown className="h-4 w-4" /></IconBtn>
                    <IconBtn label="Duplicate section" on={() => duplicate(i)}><Copy className="h-4 w-4" /></IconBtn>
                    <IconBtn label="Remove section" danger on={() => remove(i)}><Trash2 className="h-4 w-4" /></IconBtn>
                  </span>
                )}
              </div>
              {isOpen && spec && (
                <fieldset disabled={disabled} className="grid gap-5 border-t border-line p-4 md:grid-cols-2">
                  {spec.fields.map((f) => (
                    <div key={f.name} className={WIDE.includes(f.type) ? "md:col-span-2" : ""}>
                      <FieldInput f={f} value={s.data?.[f.name]} onChange={(v) => set(i, { ...s, data: { ...s.data, [f.name]: v } })} path={`sections.${i}.data.${f.name}`} errors={errors} disabled={disabled} />
                    </div>
                  ))}
                </fieldset>
              )}
              {errors[`sections.${i}.type`] && <p className="px-4 pb-3 text-sm text-[#a63d1e]">{errors[`sections.${i}.type`]}</p>}
            </li>
          );
        })}
      </ol>
      {!disabled && (
        <div className="mt-4">
          {adding === null ? (
            <Button onClick={() => setAdding(sections.length)}><Plus className="h-4 w-4" /> Add a section</Button>
          ) : (
            <div className="rounded-2xl bg-paper p-4 ring-1 ring-line">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-forest-900">Choose a section type</p>
                <label className="flex items-center gap-2 text-sm text-sage">Insert at
                  <select value={adding} onChange={(e) => setAdding(Number(e.target.value))} className="rounded-lg bg-white px-2 py-1 ring-1 ring-line">
                    {Array.from({ length: sections.length + 1 }, (_, k) => <option key={k} value={k}>{k === sections.length ? "the end" : `position ${k + 1}`}</option>)}
                  </select>
                </label>
                <Button variant="ghost" onClick={() => setAdding(null)}><X className="h-4 w-4" /></Button>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(SECTION_TYPES).filter(([k]) => k !== "home_hero").map(([k, t]) => (
                  <li key={k}>
                    <button type="button" onClick={() => add(k, adding)} className="flex h-full w-full flex-col rounded-xl bg-white p-3 text-left ring-1 ring-line hover:ring-forest/40">
                      <span className="text-sm font-medium text-forest-900">{t.label}</span>
                      {t.description && <span className="mt-0.5 text-xs text-sage">{t.description}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function IconBtn({ label, on, children, disabled, danger }: { label: string; on: () => void; children: ReactNode; disabled?: boolean; danger?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={on}
      className={cn("grid h-8 w-8 place-items-center rounded-full disabled:opacity-30", danger ? "text-[#a63d1e] hover:bg-[#fbe9e4]" : "text-forest-900 hover:bg-paper")}>{children}</button>
  );
}

export { fmtDate };
