import type { NavItem } from "./types";

export function sectionOf(nav: NavItem[], pathname: string): NavItem | undefined {
  if (pathname === "/") return nav.find((n) => n.href === "/");
  const top = (h: string) => "/" + h.split("/")[1];
  return nav.find((n) => n.href !== "/" && (pathname === n.href || pathname.startsWith(top(n.href) + "/") || pathname === top(n.href) || (n.children ?? []).some((c) => isActive(pathname, c.href))));
}

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const SAFE = /^(https?:\/\/[^\s<>"']+|mailto:[^\s<>"']+|tel:[+\d\s()-]+|\/(?!\/)[^\s<>"']*|#[\w-]+)$/i;
export const safeHref = (v: unknown) => (typeof v === "string" && SAFE.test(v.trim()) ? v.trim() : null);
