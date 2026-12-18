import { keepPreviousData, QueryClient, useQuery } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import type { Resolved, Site } from "./types";

/**
 * Data layer. The server embeds the current page's data in the HTML (#aif-data), so the first paint needs
 * no API round trip and crawlers see real content. Client-side navigation then fetches /api/public/resolve.
 */
type Boot = { kind: "page" | "article" | "notfound"; site: Site; data: any; preview: boolean; path?: string };

function readBoot(): Boot | null {
  try {
    const el = document.getElementById("aif-data");
    return el ? (JSON.parse(el.textContent || "null") as Boot) : null;
  } catch {
    return null;
  }
}

export const boot = readBoot();
export const isPreview = !!boot?.preview;
/** In preview the router runs under /preview/<token>; the rest of the URL is the site path. */
export const basename = isPreview ? (location.pathname.match(/^\/preview\/[^/]+/)?.[0] ?? "") : "";
const bootPath = (location.pathname.slice(basename.length).replace(/\/+$/, "") || "/");

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: (n, e: any) => e?.status !== 404 && n < 2 } },
});

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function getJSON<T>(url: string): Promise<T> {
  const r = await fetch(url, { headers: { Accept: "application/json" }, credentials: "same-origin" });
  if (!r.ok) throw new HttpError(r.status, `Request failed (${r.status})`);
  return r.json();
}

function resolveQueryFn(path: string) {
  return async (): Promise<Resolved> => {
    try {
      const r = await getJSON<any>(`/api/public/resolve?path=${encodeURIComponent(path)}`);
      const { kind, ...data } = r;
      return { kind, data } as Resolved;
    } catch (e: any) {
      if (e?.status === 404) return { kind: "notfound", data: null };
      throw e;
    }
  };
}

export function useSiteQuery() {
  return useQuery({
    queryKey: ["site"],
    queryFn: () => getJSON<Site>("/api/public/site"),
    initialData: boot?.site,
    // In preview the embedded site data may contain unpublished navigation/settings: never refetch it.
    staleTime: isPreview ? Infinity : 30_000,
  });
}

export function useResolve(path: string) {
  const initial = path === bootPath && boot ? ({ kind: boot.kind, data: boot.data } as Resolved) : undefined;
  return useQuery<Resolved>({
    queryKey: ["resolve", path],
    queryFn: resolveQueryFn(path),
    initialData: initial,
    staleTime: initial && isPreview ? Infinity : 30_000,
    placeholderData: keepPreviousData,
  });
}

export function prefetchResolve(path: string) {
  return queryClient.prefetchQuery({
    queryKey: ["resolve", path],
    queryFn: resolveQueryFn(path),
    staleTime: 30_000,
  });
}

const SiteCtx = createContext<Site | null>(null);
export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <SiteCtx.Provider value={site}>{children}</SiteCtx.Provider>;
}
export function useSite(): Site {
  const s = useContext(SiteCtx);
  if (!s) throw new Error("useSite outside SiteProvider");
  return s;
}

export async function getFormToken(): Promise<string> {
  return (await getJSON<{ token: string }>("/api/public/form-token")).token;
}

export async function postEnquiry(body: Record<string, unknown>): Promise<{ ok: true } | { ok: false; errors: Record<string, string>; message?: string }> {
  if (isPreview) return { ok: false, errors: {}, message: "The form is disabled in preview." };
  try {
    const r = await fetch("/api/public/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return { ok: true };
    if (r.status === 429) return { ok: false, errors: {}, message: "You've sent several messages recently. Please try again later or email us directly." };
    const errors = j.errors ?? {};
    return { ok: false, errors, message: Object.keys(errors).length ? undefined : j.message || "Something went wrong. Please try again." };
  } catch {
    return { ok: false, errors: {}, message: "We couldn't reach the server. Check your connection and try again." };
  }
}
