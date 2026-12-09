/** Offline stand-in for src/lib/api.ts, used only by the downloadable preview (vite.demo.config.ts). */
import snapshot from "./snapshot.json";
export { fmtDate, fmtDateTime, inputCls } from "../src/lib/api.helpers";

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors: Record<string, string> = {}) { super(message); }
}
export const setUnauthorizedHandler = (_fn: () => void) => {};

const S = snapshot as { responses: Record<string, any>; images: Record<string, string> };
const IMG = /\/media\/img\/(\d+)\/w\d+\.webp(?:\?v=\d+)?/g;
const withImages = (v: unknown) => JSON.parse(JSON.stringify(v).replace(IMG, (m, id) => S.images[id] ?? m));
const READ_ONLY = "This is an offline preview, so changes aren’t saved. Once the system is installed on the server, this button works.";

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; form?: FormData; raw?: boolean } = {}): Promise<T> {
  const method = opts.method ?? (opts.body || opts.form ? "POST" : "GET");
  await new Promise((r) => setTimeout(r, 120));
  if (method !== "GET") {
    if (path === "/api/auth/logout") return {} as T;
    if (path === "/api/admin/preview") throw new ApiError(400, "The live preview renders the real website from the server, so it isn’t available in this offline copy. Once installed, this panel shows the page at desktop, tablet and phone widths.");
    throw new ApiError(400, READ_ONLY);
  }
  const [p, q = ""] = path.split("?");
  const params = new URLSearchParams(q);
  let key = p;
  if (p === "/api/admin/approvals") key = `${p}?status=${params.get("status") ?? "pending"}`;
  else if (p === "/api/admin/media") key = "/api/admin/media?pageSize=200";
  else if (params.get("status") === "archived") key = `${p}?status=archived`;
  let r = S.responses[key];
  if (r === undefined || r === null) throw new ApiError(404, "Not included in the offline preview.");
  r = withImages(r);
  // simple client-side filtering so search boxes and filters still respond
  if (p === "/api/admin/media") {
    const s = (params.get("q") ?? "").toLowerCase(), k = params.get("kind"), c = params.get("category");
    r.results = r.results.filter((m: any) => (!s || `${m.name} ${m.title} ${m.alt}`.toLowerCase().includes(s)) && (!k || m.kind === k) && (!c || m.category === c));
    r.count = r.results.length;
  }
  if (p === "/api/admin/enquiries" && params.get("status")) r.results = r.results.filter((e: any) => e.status === params.get("status"));
  if (p === "/api/admin/audit-logs") {
    const a = params.get("action"), u = (params.get("user") ?? "").toLowerCase(), s = (params.get("q") ?? "").toLowerCase();
    r.results = r.results.filter((x: any) => (!a || x.action.startsWith(a)) && (!u || x.user.toLowerCase().includes(u)) && (!s || x.summary.toLowerCase().includes(s)));
    r.count = r.results.length; r.page = 1;
  }
  return r as T;
}
