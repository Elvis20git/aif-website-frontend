import type { ReactNode } from "react";
import { safeHref } from "@/lib/nav";

/**
 * Renders CMS rich text (TipTap JSON) as React elements using an allow-list.
 * No HTML strings are injected, so stored content can’t run scripts on the public site.
 */
type Node = { type: string; text?: string; attrs?: any; marks?: { type: string; attrs?: any }[]; content?: Node[] };

function marks(text: ReactNode, ms: Node["marks"], key: string): ReactNode {
  let out = text;
  for (const m of ms ?? []) {
    if (m.type === "bold") out = <strong key={key + "b"}>{out}</strong>;
    else if (m.type === "italic") out = <em key={key + "i"}>{out}</em>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (href) {
        const ext = /^https?:/.test(href);
        out = <a key={key + "a"} href={href} className="text-forest underline decoration-maize decoration-2 underline-offset-4 hover:decoration-forest" {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{out}</a>;
      }
    }
  }
  return out;
}

function render(n: Node, key: string): ReactNode {
  const kids = () => n.content?.map((c, i) => render(c, `${key}.${i}`));
  switch (n.type) {
    case "text": return marks(n.text ?? "", n.marks, key);
    case "hardBreak": return <br key={key} />;
    case "paragraph": return <p key={key}>{kids()}</p>;
    case "heading": return n.attrs?.level === 3
      ? <h3 key={key} className="!mt-4 font-display text-2xl font-medium text-forest-900">{kids()}</h3>
      : <h2 key={key} className="!mt-6 font-display text-3xl font-medium text-forest-900">{kids()}</h2>;
    case "bulletList": return <ul key={key} className="list-disc space-y-2 pl-6 marker:text-maize-600">{kids()}</ul>;
    case "orderedList": return <ol key={key} className="list-decimal space-y-2 pl-6 marker:text-maize-700">{kids()}</ol>;
    case "listItem": return <li key={key} className="[&>p]:inline">{kids()}</li>;
    case "blockquote": return <blockquote key={key} className="my-2 border-l-[3px] border-maize py-1 pl-6 font-display text-2xl leading-snug text-forest-900 md:text-[1.7rem]">{kids()}</blockquote>;
    case "horizontalRule": return <hr key={key} className="my-4 border-line" />;
    case "image": return /^\/media\//.test(n.attrs?.src ?? "")
      ? <img key={key} src={n.attrs.src} alt={n.attrs.alt ?? ""} loading="lazy" className="my-2 w-full rounded-2xl" />
      : null;
    case "doc": return <>{kids()}</>;
    default: return null;
  }
}

export function RichText({ doc, className }: { doc: Node | null | undefined; className?: string }) {
  if (!doc) return null;
  return <div className={className}>{render(doc, "r")}</div>;
}
