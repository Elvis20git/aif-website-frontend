import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownUp, ArrowRight, ClipboardCheck, FileText, Inbox, Loader2, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, fmtDate, fmtDateTime, inputCls } from "@/lib/api";
import { useCan, useUser } from "@/lib/auth";
import { Badge, Button, Card, Modal, PageTitle, StatusBadges, useAction, useConfirm } from "@/components/ui";
import { COLLECTIONS, Diff } from "./Editor";

type Row = { id: number; title: string; status: string; workflow: string; updatedAt: string; publishedAt: string | null; thumb?: string | null; subtitle?: string; path?: string; slug?: string; menuSection?: string; template?: string; sectionCount?: number; publishDate?: string; category?: string; scheduled?: boolean; submittedBy?: string | null };

const FILTERS = [
  { v: "all", l: "All" }, { v: "published", l: "Published" }, { v: "draft", l: "Drafts & changes" },
  { v: "review", l: "Awaiting approval" }, { v: "scheduled", l: "Scheduled" }, { v: "unpublished", l: "Offline" }, { v: "archived", l: "Archived" },
];

export function ContentList() {
  const { coll } = useParams();
  const meta = COLLECTIONS[coll!];
  const can = useCan();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [q, setQ] = useState("");
  const [f, setF] = useState(sp.get("status") ?? "all");
  const [sort, setSort] = useState<{ k: "title" | "meta" | "updated"; dir: 1 | -1 }>({ k: coll === "news" ? "meta" : "title", dir: coll === "news" ? -1 : 1 });
  const list = useQuery({ queryKey: ["list", coll, f === "archived"], queryFn: () => api<{ results: Row[]; archivedCount: number; requiresApproval: boolean }>(`/api/admin/${coll}${f === "archived" ? "?status=archived" : ""}`), enabled: !!meta && !["navigation", "settings"].includes(meta.etype) });
  const rows = list.data?.results ?? [];
  const metaOf = (r: Row) => (coll === "pages" ? r.path ?? "" : coll === "news" ? r.publishDate ?? "" : r.subtitle ?? "");
  const metaLabel = coll === "pages" ? "Address" : coll === "news" ? "Publication date" : coll === "reports" ? "Type" : coll === "executives" ? "Job title" : "Group";

  const view = useMemo(() => {
    const m = rows.filter((r) => {
      if (q && !`${r.title} ${metaOf(r)}`.toLowerCase().includes(q.toLowerCase())) return false;
      switch (f) {
        case "published": return r.status === "published" && !r.scheduled;
        case "draft": return r.workflow === "draft" || r.workflow === "rejected";
        case "review": return r.workflow === "in_review";
        case "scheduled": return !!r.scheduled;
        case "unpublished": return r.status === "unpublished";
        default: return true;
      }
    });
    const key = (r: Row) => (sort.k === "title" ? r.title.toLowerCase() : sort.k === "meta" ? metaOf(r) : r.updatedAt);
    return m.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * sort.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q, f, sort]);

  if (!meta) return <p className="text-sage">Unknown section.</p>;
  if (meta.etype === "navigation" || meta.etype === "settings") return <Navigate to={`/${coll}/1`} replace />;

  const H = ({ k, children }: { k: typeof sort.k; children: React.ReactNode }) => (
    <th scope="col" className="px-4 py-3 text-left font-medium">
      <button type="button" onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : 1 }))} className="inline-flex items-center gap-1 hover:text-forest" aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
        {children}<ArrowDownUp className="h-3.5 w-3.5 opacity-50" />
      </button>
    </th>
  );

  return (
    <>
      <PageTitle title={meta.label} intro={meta.intro} actions={can("content.edit") && <Button variant="primary" onClick={() => nav(`/${coll}/new`)}><Plus className="h-4 w-4" /> New {meta.singular}</Button>} />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 overflow-x-auto pb-1">
          <div className="flex w-max gap-1.5 px-1" role="group" aria-label="Filter by status">
            {FILTERS.filter((x) => x.v !== "scheduled" || coll === "news").map((x) => (
              <button key={x.v} type="button" aria-pressed={f === x.v} onClick={() => setF(x.v)} className={"rounded-full px-3.5 py-1.5 text-sm transition-colors " + (f === x.v ? "bg-forest text-white" : "bg-white text-forest-900 ring-1 ring-line hover:ring-forest/30")}>
                {x.l}{x.v === "archived" && list.data?.archivedCount ? ` (${list.data.archivedCount})` : ""}
              </button>
            ))}
          </div>
        </div>
        <label className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search" className={inputCls + " pl-9"} />
        </label>
      </div>
      {list.isLoading ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-line text-sage">
              <tr><H k="title">Title</H><H k="meta">{metaLabel}</H><th scope="col" className="px-4 py-3 text-left font-medium">Status</th><H k="updated">Last updated</H></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {view.map((r) => (
                <tr key={r.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link to={`/${coll}/${r.id}`} className="flex items-center gap-3 font-medium text-forest-900 hover:underline">
                      {r.thumb ? <img src={r.thumb} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-mist object-cover" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-mist text-sage"><FileText className="h-4 w-4" /></span>}
                      <span className="line-clamp-2">{r.title}{r.template === "home" && <span className="ml-2 text-xs font-normal text-sage">(homepage)</span>}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sage">{coll === "news" ? fmtDate(r.publishDate) : coll === "pages" ? <span className="font-mono text-xs">{r.path} · {r.sectionCount} sections</span> : r.subtitle}</td>
                  <td className="px-4 py-3"><StatusBadges pub={r.status} wf={r.workflow} scheduled={r.scheduled} /></td>
                  <td className="px-4 py-3 text-sage">{fmtDateTime(r.updatedAt)}</td>
                </tr>
              ))}
              {!view.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-sage">Nothing matches.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-sage">{view.length} of {rows.length} items · {list.data?.requiresApproval ? "changes need approval before going live" : "approval not required"}</p>
    </>
  );
}

/* ------------------------------------------------------------------ dashboard */
export function Dashboard() {
  const user = useUser();
  const can = useCan();
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api("/api/admin/dashboard") });
  const d = q.data;
  const count = (k: string, s: string) => d?.counts?.[k]?.[s] ?? 0;
  const tiles = [
    { label: "Pages", coll: "pages" }, { label: "News articles", coll: "news" }, { label: "Executives", coll: "executives" },
    { label: "Products", coll: "products" }, { label: "Partners", coll: "partners" }, { label: "Reports", coll: "reports" },
  ];
  return (
    <>
      <PageTitle title={`Hello, ${user.name.split(" ")[0]}`} intro="What needs your attention on the website today." />
      {!d ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            {can("content.view") && (
              <Link to="/approvals" className="group rounded-3xl bg-forest p-6 text-white ring-1 ring-forest transition hover:bg-forest-600">
                <ClipboardCheck className="h-6 w-6 text-maize" />
                <p className="mt-4 font-display text-5xl font-semibold tabular">{d.pendingApprovals}</p>
                <p className="mt-1 text-white/75">awaiting approval</p>
              </Link>
            )}
            {can("enquiries.view") && (
              <Link to="/enquiries" className="group rounded-3xl bg-white p-6 ring-1 ring-line transition hover:ring-forest/30">
                <Inbox className="h-6 w-6 text-forest" />
                <p className="mt-4 font-display text-5xl font-semibold text-forest-900 tabular">{d.newEnquiries}</p>
                <p className="mt-1 text-sage">new enquiries</p>
              </Link>
            )}
            {can("content.view") && (
              <Card>
                <p className="font-display text-lg text-forest-900">Scheduled news</p>
                {d.scheduledNews?.length ? (
                  <ul className="mt-3 flex flex-col gap-2 text-sm">{d.scheduledNews.map((a: any) => <li key={a.id}><Link to={`/news/${a.id}`} className="text-forest hover:underline">{a.title}</Link> <span className="text-sage">· goes live {fmtDate(a.date)}</span></li>)}</ul>
                ) : <p className="mt-3 text-sm text-sage">No articles are scheduled.</p>}
              </Card>
            )}
          </div>

          {can("content.view") && (
            <Card>
              <h2 className="mb-4 font-display text-lg text-forest-900">Content</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tiles.map((t) => (
                  <li key={t.coll}>
                    <Link to={`/${t.coll}`} className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 hover:bg-mist">
                      <span>
                        <span className="block font-medium text-forest-900">{t.label}</span>
                        <span className="text-xs text-sage">{count(t.coll, "published")} published{count(t.coll, "draft") ? ` · ${count(t.coll, "draft")} draft` : ""}{count(t.coll, "unpublished") ? ` · ${count(t.coll, "unpublished")} offline` : ""}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-sage" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {can("content.view") && (
              <Card>
                <h2 className="mb-3 font-display text-lg text-forest-900">My drafts</h2>
                {d.myDrafts?.length ? (
                  <ul className="divide-y divide-line">
                    {d.myDrafts.map((x: any) => {
                      const coll = Object.entries(COLLECTIONS).find(([, v]) => v.etype === x.entityType)?.[0];
                      return (
                        <li key={x.entityType + x.entityId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                          <Link to={`/${coll}/${x.entityId}`} className="min-w-0 truncate text-forest-900 hover:underline">{x.title}</Link>
                          <span className="flex shrink-0 items-center gap-2">{x.status === "rejected" && <Badge tone="red">Changes requested</Badge>}<span className="text-xs text-sage">{x.typeLabel}</span></span>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className="text-sm text-sage">You have no unsubmitted drafts.</p>}
              </Card>
            )}
            {can("audit.view") && (
              <Card>
                <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg text-forest-900">Recent activity</h2><Link to="/audit" className="text-sm text-forest hover:underline">Audit log</Link></div>
                <ul className="divide-y divide-line">
                  {(d.recent ?? []).map((a: any) => (
                    <li key={a.id} className="py-2.5 text-sm"><span className="text-forest-900">{a.summary}</span><span className="block text-xs text-sage">{a.user} · {fmtDateTime(a.at)}</span></li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ approvals */
export function Approvals() {
  const can = useCan();
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [open, setOpen] = useState<number | null>(null);
  const q = useQuery({ queryKey: ["approvals", tab], queryFn: () => api(`/api/admin/approvals?status=${tab}`) });
  return (
    <>
      <PageTitle title="Approvals" intro="Compare each submitted change with what is live, then approve (it publishes immediately) or send it back with a comment. You can’t approve your own changes." />
      <div className="mb-4 flex gap-1.5">
        {(["pending", "history"] as const).map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={"rounded-full px-3.5 py-1.5 text-sm " + (tab === t ? "bg-forest text-white" : "bg-white ring-1 ring-line")}>{t === "pending" ? "Waiting" : "Decided"}</button>)}
      </div>
      {!q.data ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : q.data.results.length === 0 ? <Card><p className="text-sage">{tab === "pending" ? "Nothing is waiting for approval." : "No decisions yet."}</p></Card> : (
        <ul className="flex flex-col gap-3">
          {q.data.results.map((a: any) => (
            <li key={a.id}>
              <Card className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="eyebrow text-sage">{a.typeLabel} · v{a.version}</p>
                  <p className="mt-1 font-display text-xl text-forest-900">{a.title}</p>
                  <p className="mt-1 text-sm text-sage">Submitted by {a.submittedBy ?? "—"} · {fmtDateTime(a.submittedAt)}{a.note ? ` — “${a.note}”` : ""}</p>
                  {tab === "history" && <p className="mt-1 text-sm"><Badge tone={a.status === "approved" ? "green" : a.status === "rejected" ? "red" : "grey"}>{a.status}</Badge> <span className="text-sage">{a.decidedBy ? `by ${a.decidedBy}` : ""} {fmtDateTime(a.decidedAt)}{a.comment ? ` — “${a.comment}”` : ""}</span></p>}
                </div>
                {tab === "pending" && <Button variant={can("content.approve") ? "primary" : "secondary"} onClick={() => setOpen(a.id)}>{can("content.approve") ? "Review" : "View changes"}</Button>}
              </Card>
            </li>
          ))}
        </ul>
      )}
      {open !== null && <ApprovalReview id={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ApprovalReview({ id, onClose }: { id: number; onClose: () => void }) {
  const can = useCan();
  const confirm = useConfirm();
  const { exec, busy } = useAction();
  const client = useQueryClient();
  const q = useQuery({ queryKey: ["approval", id], queryFn: () => api(`/api/admin/approvals/${id}`) });
  const qc = q.data;
  const decide = async (decision: "approve" | "reject") => {
    const c = await confirm(decision === "approve"
      ? { title: "Approve and publish?", body: "The change goes live on the website immediately.", confirm: "Approve and publish", input: { label: "Comment (optional)" } }
      : { title: "Send back for changes?", body: "Nothing changes on the website. The editor sees your comment.", confirm: "Send back", input: { label: "What needs to change?", required: true } });
    if (!c.ok) return;
    const r = await exec(decision, () => api(`/api/admin/approvals/${id}/${decision}`, { body: { comment: c.text } }), decision === "approve" ? "Approved and published." : "Sent back to the editor.");
    if (r.ok) { onClose(); client.invalidateQueries(); }
  };
  const coll = qc && Object.entries(COLLECTIONS).find(([, v]) => v.etype === qc.entityType)?.[0];
  return (
    <Modal open onClose={onClose} wide title={qc ? `${qc.typeLabel}: ${qc.title}` : "Loading…"}
      footer={qc && (
        <>
          {coll && <Link to={`/${coll}/${qc.entityId}`} className="mr-auto self-center text-sm text-forest hover:underline">Open in the editor (with preview)</Link>}
          {can("content.approve") && !qc.selfBlocked && <><Button onClick={() => decide("reject")} loading={busy === "reject"}>Send back</Button><Button variant="gold" onClick={() => decide("approve")} loading={busy === "approve"}>Approve and publish</Button></>}
          {qc.selfBlocked && <p className="text-sm text-sage">You worked on this change, so another approver must decide.</p>}
        </>
      )}>
      {!qc ? <Loader2 className="h-6 w-6 animate-spin text-sage" /> : (
        <>
          {qc.note && <p className="mb-4 rounded-xl bg-[#e6eef8] p-3 text-sm text-[#1f4f86]">Note from {qc.submittedBy}: “{qc.note}”</p>}
          {!qc.before && <p className="mb-4 rounded-xl bg-maize-100 p-3 text-sm text-maize-700">This item has never been published. Approving publishes it for the first time.</p>}
          <Diff fields={qc.fields} a={qc.before ?? {}} b={qc.after} labels={["Live now", "Proposed"]} />
        </>
      )}
    </Modal>
  );
}
