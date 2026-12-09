import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { api, setUnauthorizedHandler } from "@/lib/api";
import { UserProvider, useMeQuery } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { ConfirmProvider, ToastProvider } from "@/components/ui";
import { AuthShell, ChangePasswordForm, LoginPage, MfaPage, ResetPage } from "@/pages/Auth";
import { lazy, Suspense } from "react";

// Code-split: each area of the admin loads on first use (the rich-text editor is the largest part).
const EditorRoute = lazy(() => import("@/pages/Editor").then((m) => ({ default: m.EditorRoute })));
const Lists = () => import("@/pages/Lists");
const Ops = () => import("@/pages/Operations");
const Approvals = lazy(() => Lists().then((m) => ({ default: m.Approvals })));
const ContentList = lazy(() => Lists().then((m) => ({ default: m.ContentList })));
const Dashboard = lazy(() => Lists().then((m) => ({ default: m.Dashboard })));
const Account = lazy(() => Ops().then((m) => ({ default: m.Account })));
const Audit = lazy(() => Ops().then((m) => ({ default: m.Audit })));
const Enquiries = lazy(() => Ops().then((m) => ({ default: m.Enquiries })));
const MediaLibrary = lazy(() => Ops().then((m) => ({ default: m.MediaLibrary })));
const SystemSettings = lazy(() => Ops().then((m) => ({ default: m.SystemSettings })));
const Users = lazy(() => Ops().then((m) => ({ default: m.Users })));

function Spinner() {
  return <div className="grid min-h-screen place-items-center"><Loader2 className="h-7 w-7 animate-spin text-sage" /></div>;
}

function Portal() {
  const me = useMeQuery();
  const nav = useNavigate();
  const loc = useLocation();
  const user = me.data?.user;
  const counts = useQuery({ queryKey: ["dashboard"], queryFn: () => api("/api/admin/dashboard"), enabled: !!user && !user.mustChangePassword, refetchInterval: 60_000 });
  useEffect(() => { setUnauthorizedHandler(() => { me.refetch(); }); }, [me]);
  useEffect(() => {
    if (!me.data) return;
    if (!me.data.user) nav(me.data.mfaPending ? "/mfa" : `/login${loc.pathname !== "/" ? `?next=${encodeURIComponent(loc.pathname)}` : ""}`, { replace: true });
  }, [me.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return <Spinner />;
  if (user.mustChangePassword) {
    return (
      <AuthShell title="Choose your own password" intro="You signed in with a temporary password. Replace it before continuing.">
        <ChangePasswordForm forced onDone={() => me.refetch()} />
      </AuthShell>
    );
  }
  return (
    <UserProvider user={user}>
      <Shell user={user} pending={counts.data?.pendingApprovals ?? 0} newEnquiries={counts.data?.newEnquiries ?? 0}>
        <Suspense fallback={<Loader2 className="h-6 w-6 animate-spin text-sage" />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/media" element={<MediaLibrary />} />
          <Route path="/users" element={<Users />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/enquiries" element={<Enquiries />} />
          <Route path="/settings" element={<SystemSettings />} />
          <Route path="/account" element={<Account />} />
          <Route path="/:coll" element={<ContentList />} />
          <Route path="/:coll/:id" element={<EditorRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </Shell>
    </UserProvider>
  );
}

function MfaRoute() {
  const me = useMeQuery();
  if (!me.data) return <Spinner />;
  if (me.data.user) return <Navigate to="/" replace />;
  if (!me.data.mfaPending) return <Navigate to="/login" replace />;
  return <MfaPage mode={me.data.mfaPending} />;
}

export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/mfa" element={<MfaRoute />} />
          <Route path="/reset" element={<ResetPage />} />
          <Route path="/*" element={<Portal />} />
        </Routes>
      </ConfirmProvider>
    </ToastProvider>
  );
}
