import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, ClipboardCheck, FileText, Newspaper, Users2, Package, Handshake, BookOpen, Image as ImageIcon,
  Inbox, ShieldCheck, ScrollText, Settings, ChevronsLeft, Menu, X, LogOut, ExternalLink, UserCircle2, ChevronDown, Navigation,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { api } from "@/lib/api";
import { ROLE_LABEL, type Me } from "@/lib/auth";

type NavItem = { href: string; label: string; icon: any; perm: string; badge?: number };
type Props = { user: Me; pending: number; newEnquiries: number; children: ReactNode };

export function Shell({ user, pending, newEnquiries, children }: Props) {
  const loc = useLocation().pathname;
  const path = "/admin" + (loc === "/" ? "" : loc);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { try { setCollapsed(localStorage.getItem("aif-admin-collapsed") === "1"); } catch {} }, []);
  useEffect(() => { setMobile(false); setMenu(false); }, [path]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const toggle = () => { setCollapsed((c) => { try { localStorage.setItem("aif-admin-collapsed", c ? "0" : "1"); } catch {} return !c; }); };

  const groups: { label: string; items: NavItem[] }[] = [
    { label: "", items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, perm: "" },
      { href: "/admin/approvals", label: "Approvals", icon: ClipboardCheck, perm: "content.view", badge: pending },
    ] },
    { label: "Website", items: [
      { href: "/admin/pages", label: "Pages", icon: FileText, perm: "content.view" },
      { href: "/admin/news", label: "News", icon: Newspaper, perm: "content.view" },
      { href: "/admin/executives", label: "Executive Team", icon: Users2, perm: "content.view" },
      { href: "/admin/products", label: "Products", icon: Package, perm: "content.view" },
      { href: "/admin/partners", label: "Partners", icon: Handshake, perm: "content.view" },
      { href: "/admin/reports", label: "Reports", icon: BookOpen, perm: "content.view" },
      { href: "/admin/navigation", label: "Navigation & footer", icon: Navigation, perm: "content.view" },
      { href: "/admin/media", label: "Media library", icon: ImageIcon, perm: "media.view" },
    ] },
    { label: "Operations", items: [
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, perm: "enquiries.view", badge: newEnquiries },
      { href: "/admin/users", label: "Users & roles", icon: ShieldCheck, perm: "users.manage" },
      { href: "/admin/audit", label: "Audit log", icon: ScrollText, perm: "audit.view" },
      { href: "/admin/settings", label: "Settings", icon: Settings, perm: "content.view" },
    ] },
  ];
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  const nav = (compact: boolean) => (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6">
      {groups.map((g) => {
        const items = g.items.filter((i) => !i.perm || user.permissions.includes(i.perm));
        if (!items.length) return null;
        return (
          <div key={g.label || "main"}>
            {g.label && !compact && <p className="eyebrow mb-2 px-3 text-[10px] text-white/40">{g.label}</p>}
            <ul className="flex flex-col gap-0.5">
              {items.map((i) => (
                <li key={i.href}>
                  <Link
                    to={i.href.replace(/^\/admin/, "") || "/"}
                    title={compact ? i.label : undefined}
                    aria-current={active(i.href) ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] transition-colors",
                      active(i.href) ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                      compact && "justify-center px-0"
                    )}
                  >
                    {active(i.href) && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-maize" aria-hidden="true" />}
                    <i.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {!compact && <span className="flex-1">{i.label}</span>}
                    {!!i.badge && (
                      <span className={cn("grid min-w-5 place-items-center rounded-full bg-maize px-1.5 text-[11px] font-semibold text-forest-950 tabular", compact && "absolute right-1 top-1 min-w-4 text-[9px]")}>{i.badge}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 flex-col bg-forest-950 text-white transition-[width] duration-300 lg:flex", collapsed ? "w-[76px]" : "w-64")}>
        <div className={cn("flex h-16 items-center gap-3 px-6", collapsed && "justify-center px-0")}>
          <span className="font-display text-[22px] font-bold tracking-[-0.04em]">AIF</span>
          {!collapsed && <span className="text-xs leading-tight text-white/60">Website<br />administration</span>}
        </div>
        {nav(collapsed)}
        <button type="button" onClick={toggle} className="m-3 flex items-center justify-center gap-2 rounded-xl py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <ChevronsLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />{!collapsed && "Collapse"}
        </button>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobile && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.3 }} className="absolute inset-y-0 left-0 flex w-72 flex-col bg-forest-950 text-white">
              <div className="flex h-16 items-center justify-between px-6">
                <span className="font-display text-[22px] font-bold tracking-[-0.04em]">AIF</span>
                <button type="button" onClick={() => setMobile(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
              </div>
              {nav(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-paper/90 px-4 backdrop-blur md:px-8">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="hidden text-sm text-sage lg:block">Africa Improved Foods</div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm text-forest hover:bg-white sm:inline-flex">View website <ExternalLink className="h-3.5 w-3.5" /></a>
            <div className="relative" ref={menuRef}>
              <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 hover:bg-white">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-sm font-semibold text-white">{user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</span>
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-medium leading-tight text-forest-900">{user.name}</span>
                  <span className="block text-xs leading-tight text-sage">{user.roles.map((r) => ROLE_LABEL[r] ?? r).join(", ")}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-sage" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-menu ring-1 ring-line">
                  <p className="truncate px-3 py-2 text-xs text-sage">{user.email}</p>
                  <Link to="/account" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-paper"><UserCircle2 className="h-4 w-4" /> My account</Link>
                  <button type="button" onClick={async () => { await api("/api/auth/logout", { method: "POST" }).catch(() => {}); location.href = "/admin/login"; }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-paper"><LogOut className="h-4 w-4" /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 py-8 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
