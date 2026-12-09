import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Wordmark } from "@/components/Wordmark";
import { api, inputCls } from "@/lib/api";

export function AuthShell({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-forest-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(90%_120%_at_85%_0%,#1f6a4f_0%,#0e3a2c_40%,#05170f_100%)]" aria-hidden="true" />
        <div className="relative"><Wordmark /></div>
        <div className="relative">
          <p className="eyebrow text-maize-200">Website administration</p>
          <p className="mt-4 max-w-md font-display text-4xl font-medium leading-tight">Every change reviewed. Every change recorded.</p>
        </div>
        <p className="relative text-sm text-white/50">Authorised AIF staff only. Activity is logged.</p>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Wordmark className="text-forest-900" /></div>
          <h1 className="font-display text-3xl font-medium text-forest-900">{title}</h1>
          {intro && <p className="mt-2 text-sage">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

const Submit = ({ busy, children }: { busy: boolean; children: ReactNode }) => (
  <button type="submit" disabled={busy} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 font-medium text-white transition-colors hover:bg-forest-600 disabled:opacity-70">
    {busy && <Loader2 className="h-4 w-4 animate-spin" />}{children}
  </button>
);
const Msg = ({ ok, text }: { ok?: boolean; text: string | null }) =>
  text ? <p role={ok ? "status" : "alert"} className={ok ? "rounded-xl bg-forest-50 p-3 text-sm text-forest" : "rounded-xl bg-[#fbe9e4] p-3 text-sm text-[#a63d1e]"}>{text}</p> : null;

function useForm() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr(null);
    try { await fn(); } catch (e: any) { setErr(e?.message ?? "Something went wrong."); } finally { setBusy(false); }
  };
  return { busy, err, run };
}

export function LoginPage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { busy, err, run } = useForm();
  useEffect(() => { api("/api/auth/csrf").catch(() => {}); }, []);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    run(async () => {
      const r = await api<{ mfa: string }>("/api/auth/login", { body: { email: fd.get("email"), password: fd.get("password") } });
      qc.removeQueries({ queryKey: ["me"] });
      nav(r.mfa === "none" ? "/" : "/mfa", { replace: true });
    });
  };
  return (
    <AuthShell title="Sign in" intro="Use your AIF work account.">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Msg text={err} />
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Work email</span>
          <input name="email" type="email" autoComplete="username" required className={inputCls} autoFocus /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Password</span>
          <input name="password" type="password" autoComplete="current-password" required className={inputCls} /></label>
        <Submit busy={busy}>Sign in</Submit>
        <p className="text-center text-sm text-sage">Forgot your password? Ask a Super Admin for a one-time reset link.</p>
      </form>
    </AuthShell>
  );
}

export function MfaPage({ mode }: { mode: "verify" | "enrol" }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { busy, err, run } = useForm();
  const [enrol, setEnrol] = useState<{ secret: string; qrSvg: string } | null>(null);
  const [enrolErr, setEnrolErr] = useState<string | null>(null);
  useEffect(() => {
    if (mode === "enrol") api<{ secret: string; qrSvg: string }>("/api/auth/mfa/enrol", { method: "POST" }).then(setEnrol).catch((e) => setEnrolErr(e.message));
  }, [mode]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "");
    run(async () => {
      await api("/api/auth/mfa", { body: { code } });
      qc.removeQueries({ queryKey: ["me"] });
      nav("/", { replace: true });
    });
  };
  const cancel = async () => { await api("/api/auth/logout", { method: "POST" }).catch(() => {}); qc.removeQueries({ queryKey: ["me"] }); nav("/login"); };
  return (
    <AuthShell title={mode === "enrol" ? "Set up two-step sign-in" : "Two-step verification"} intro={mode === "enrol" ? "Every administrator uses an authenticator app. This takes a minute, once." : "Enter the code from your authenticator app."}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {mode === "enrol" && (
          <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-ink/80">
              <li>Open Microsoft Authenticator, Google Authenticator or a similar app.</li>
              <li>Scan this code, or enter the key by hand.</li>
              <li>Type the 6-digit code the app shows.</li>
            </ol>
            {enrol ? (
              <div className="mt-4 flex flex-col items-center gap-3">
                <img src={`data:image/svg+xml;utf8,${encodeURIComponent(enrol.qrSvg)}`} alt="QR code for your authenticator app" width={180} height={180} className="rounded-xl bg-white p-2 ring-1 ring-line" />
                <code className="select-all break-all rounded-lg bg-paper px-3 py-2 text-center font-mono text-xs tracking-wider">{enrol.secret}</code>
              </div>
            ) : enrolErr ? <p className="mt-3 text-sm text-[#a63d1e]">{enrolErr}</p> : <Loader2 className="mx-auto mt-4 h-6 w-6 animate-spin text-sage" />}
          </div>
        )}
        <Msg text={err} />
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">6-digit code</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required className={inputCls + " text-center font-mono text-xl tracking-[0.4em]"} autoFocus /></label>
        <Submit busy={busy}>{mode === "verify" ? "Verify" : "Turn on two-step sign-in and continue"}</Submit>
        <button type="button" onClick={cancel} className="text-center text-sm text-sage hover:text-forest">Cancel and sign out</button>
      </form>
    </AuthShell>
  );
}

export function ResetPage() {
  const [params] = useSearchParams();
  const { busy, err, run } = useForm();
  const [done, setDone] = useState(false);
  const [mismatch, setMismatch] = useState<string | null>(null);
  useEffect(() => { api("/api/auth/csrf").catch(() => {}); }, []);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("confirm")) { setMismatch("The two passwords don’t match."); return; }
    setMismatch(null);
    run(async () => { await api("/api/auth/reset", { body: { token: params.get("token"), password: fd.get("password") } }); setDone(true); });
  };
  return (
    <AuthShell title="Choose a new password">
      {done ? (
        <div className="flex flex-col gap-4"><Msg ok text="Your password has been changed. Sign in with it now." /><Link to="/login" className="rounded-full bg-forest px-5 py-3 text-center font-medium text-white">Go to sign-in</Link></div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Msg text={mismatch ?? err} />
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">New password</span>
            <input name="password" type="password" autoComplete="new-password" required minLength={12} className={inputCls} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Repeat new password</span>
            <input name="confirm" type="password" autoComplete="new-password" required minLength={12} className={inputCls} /></label>
          <p className="text-xs text-sage">At least 12 characters, mixing three of: lowercase, uppercase, numbers, symbols.</p>
          <Submit busy={busy}>Set password</Submit>
        </form>
      )}
    </AuthShell>
  );
}

export function ChangePasswordForm({ forced, onDone }: { forced?: boolean; onDone?: () => void }) {
  const { busy, err, run } = useForm();
  const [ok, setOk] = useState(false);
  const qc = useQueryClient();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    run(async () => {
      if (fd.get("new") !== fd.get("confirm")) throw new Error("The two new passwords don’t match.");
      await api("/api/auth/password", { body: { current: fd.get("current"), new: fd.get("new") } });
      setOk(true); form.reset();
      qc.removeQueries({ queryKey: ["me"] });
      onDone?.();
    });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {ok && <Msg ok text="Password changed." />}
      <Msg text={err} />
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">{forced ? "Temporary password" : "Current password"}</span>
        <input name="current" type="password" autoComplete="current-password" required className={inputCls} /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">New password</span>
        <input name="new" type="password" autoComplete="new-password" required minLength={12} className={inputCls} /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-forest-900">Repeat new password</span>
        <input name="confirm" type="password" autoComplete="new-password" required minLength={12} className={inputCls} /></label>
      <p className="text-xs text-sage">At least 12 characters, mixing three of: lowercase, uppercase, numbers, symbols.</p>
      <Submit busy={busy}>Change password</Submit>
    </form>
  );
}
