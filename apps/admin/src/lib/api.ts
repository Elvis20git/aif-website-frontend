/** REST client for the Django API. Session cookie + CSRF header; errors carry the server's plain-language message. */
export class ApiError extends Error {
  constructor(public status: number, message: string, public errors: Record<string, string> = {}) { super(message); }
}

function csrf() {
  const m = document.cookie.match(/(?:^|;\s*)aif_csrf=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; form?: FormData; raw?: boolean } = {}): Promise<T> {
  const method = opts.method ?? (opts.body || opts.form ? "POST" : "GET");
  const headers: Record<string, string> = { Accept: "application/json" };
  if (method !== "GET") headers["X-CSRFToken"] = csrf();
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  let r: Response;
  try {
    r = await fetch(path.startsWith("/") ? path : `/api/${path}`, {
      method, headers, credentials: "same-origin",
      body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
    });
  } catch {
    throw new ApiError(0, "Can’t reach the server. Check your connection and try again.");
  }
  if (opts.raw && r.ok) return r as unknown as T;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && !path.includes("/auth/")) onUnauthorized?.();
    throw new ApiError(r.status, j.message || `Request failed (${r.status}).`, j.errors || {});
  }
  return j as T;
}

export { fmtDate, fmtDateTime, inputCls } from "./api.helpers";
