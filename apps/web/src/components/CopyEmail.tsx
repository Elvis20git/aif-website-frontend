import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

export function CopyEmail({ email, className, dark = false }: { email: string; className?: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const r = document.createRange();
      const el = document.getElementById(`email-${email}`);
      if (el) { r.selectNodeContents(el); const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(r); }
    }
  };
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <a id={`email-${email}`} href={`mailto:${email}`} className="link-underline select-all break-all">{email}</a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email address copied" : `Copy ${email}`}
        className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors", dark ? "hover:bg-white/10" : "hover:bg-forest/5")}
      >
        {copied ? <Check className="h-4 w-4 text-maize" /> : <Copy className="h-4 w-4 opacity-60" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </span>
  );
}
