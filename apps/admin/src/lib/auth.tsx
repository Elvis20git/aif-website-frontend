import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import { api } from "@/lib/api";

export type Me = { id: number; email: string; name: string; roles: string[]; permissions: string[]; mfaEnabled: boolean; mustChangePassword: boolean; lastLogin: string | null };
export type MeResponse = { user: Me | null; mfaPending?: "verify" | "enrol" | null; idleTimeout?: number };

export function useMeQuery() {
  return useQuery({ queryKey: ["me"], queryFn: () => api<MeResponse>("/api/auth/me"), staleTime: 60_000, refetchOnWindowFocus: true });
}

const Ctx = createContext<Me | null>(null);
export const UserProvider = ({ user, children }: { user: Me; children: ReactNode }) => <Ctx.Provider value={user}>{children}</Ctx.Provider>;
export function useUser() {
  const u = useContext(Ctx);
  if (!u) throw new Error("useUser outside UserProvider");
  return u;
}
export const useCan = () => {
  const u = useUser();
  return (code: string) => u.permissions.includes(code);
};

export const ROLE_LABEL: Record<string, string> = { super_admin: "Super Admin", website_admin: "Website Admin", editor: "Editor", approver: "Approver", viewer: "Viewer" };

export function useRefreshMe() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["me"] });
}
