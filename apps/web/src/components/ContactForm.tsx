import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { getFormToken, postEnquiry } from "@/lib/data";

type State = { ok: true } | { ok: false; errors: Record<string, string>; message?: string } | null;

function Submit({ pending }: { pending: boolean }) {
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 font-medium text-white transition-colors hover:bg-forest-600 disabled:opacity-70">
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {pending ? "Sending…" : "Send message"}
    </button>
  );
}

/** Contact form: validated in the browser and again on the server; stored as an enquiry in the CMS. */
export function ContactForm({ topics, success }: { topics: string[]; success: string }) {
  const [state, setState] = useState<State>(null);
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");
  useEffect(() => { getFormToken().then(setToken).catch(() => setToken("")); }, []);
  const action = async (fd: FormData) => {
    setPending(true);
    try {
      const r = await postEnquiry({ ...Object.fromEntries(fd.entries()), consent: fd.get("consent") === "on" ? "on" : "" });
      setState(r);
      if (!r.ok && !Object.keys(r.errors).length) getFormToken().then(setToken).catch(() => {});
    } finally {
      setPending(false);
    }
  };
  const [again, setAgain] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state && !state.ok ? state.errors : {};
  const done = state?.ok && again === 0;

  useEffect(() => {
    if (state && !state.ok) {
      const first = Object.keys(state.errors)[0];
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }, [state]);

  const field = "w-full rounded-xl bg-white px-4 py-3.5 text-[16px] ring-1 ring-line transition-shadow placeholder:text-sage/60 focus:outline-none focus:ring-2 focus:ring-forest";
  const err = (k: string) => errors[k] && <p id={`${k}-error`} className="mt-1.5 text-sm text-[#a63d1e]">{errors[k]}</p>;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <AnimatePresence mode="wait">
      {done ? (
        <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-start gap-5 rounded-3xl bg-white p-8 ring-1 ring-line md:p-10" role="status">
          <CheckCircle2 className="h-10 w-10 text-forest" aria-hidden="true" />
          <h3 className="font-display text-3xl text-forest-900">Message sent</h3>
          <p className="text-sage">{success}</p>
          <button type="button" onClick={() => setAgain((n) => n + 1)} className="rounded-full px-5 py-2.5 text-sm font-medium text-forest ring-1 ring-forest/25 hover:bg-forest/5">Write another message</button>
        </motion.div>
      ) : (
        <motion.form key={"form" + again} ref={formRef} onSubmit={(e) => { e.preventDefault(); setAgain(0); void action(new FormData(e.currentTarget)); }} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 sm:grid-cols-2">
          <input type="hidden" name="token" value={token} />
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor="cf-website">Website</label>
            <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div>
            <label htmlFor="cf-name" className="mb-1.5 block text-sm font-medium text-forest-900">Full name</label>
            <input id="cf-name" name="name" autoComplete="name" required maxLength={120} className={cn(field, errors.name && "ring-2 ring-[#a63d1e]")} {...aria("name")} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="cf-email" className="mb-1.5 block text-sm font-medium text-forest-900">Email</label>
            <input id="cf-email" name="email" type="email" autoComplete="email" required maxLength={200} className={cn(field, errors.email && "ring-2 ring-[#a63d1e]")} {...aria("email")} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="cf-org" className="mb-1.5 block text-sm font-medium text-forest-900">Organisation <span className="font-normal text-sage">(optional)</span></label>
            <input id="cf-org" name="organisation" autoComplete="organization" maxLength={160} className={field} />
          </div>
          <div>
            <label htmlFor="cf-topic" className="mb-1.5 block text-sm font-medium text-forest-900">Your message is about</label>
            <select id="cf-topic" name="topic" defaultValue="" required className={cn(field, "appearance-none pr-10", errors.topic && "ring-2 ring-[#a63d1e]")} {...aria("topic")}>
              <option value="" disabled>Choose a topic</option>
              {topics.map((t) => <option key={t}>{t}</option>)}
            </select>
            {err("topic")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cf-message" className="mb-1.5 block text-sm font-medium text-forest-900">Message</label>
            <textarea id="cf-message" name="message" rows={6} required maxLength={5000} className={cn(field, "resize-y", errors.message && "ring-2 ring-[#a63d1e]")} {...aria("message")} />
            {err("message")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cf-consent" className="flex items-start gap-3 text-[15px] text-sage">
              <input id="cf-consent" name="consent" type="checkbox" className="mt-1 h-4 w-4 accent-forest" {...aria("consent")} />
              I agree that AIF may use these details to reply to my message.
            </label>
            {err("consent")}
          </div>
          {state && !state.ok && state.message && <p className="text-sm text-[#a63d1e] sm:col-span-2" role="alert">{state.message}</p>}
          <div className="sm:col-span-2"><Submit pending={pending} /></div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
