import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Bold, FileUp, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Quote, Redo2, Undo2, Unlink } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { MediaPicker } from "./MediaPicker";
import { useToast, useConfirm } from "./ui";
import { api } from "@/lib/api";

/**
 * Rich-text editor for article bodies (TipTap). Output is JSON limited to headings, paragraphs,
 * lists, quotes, links and library images; the server re-checks it against the same allow-list.
 */
export function RichEditor({ value, onChange, allowWordImport, id }: { value: any; onChange: (v: any) => void; allowWordImport?: boolean; id?: string }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [picker, setPicker] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, strike: false }),
      Link.configure({ openOnClick: false, autolink: true, protocols: ["mailto"], HTMLAttributes: { rel: "noopener noreferrer" } }),
      Image.configure({ inline: false }),
    ],
    content: value,
    editorProps: { attributes: { class: "prose-cms min-h-[280px] px-5 py-4 focus:outline-none", ...(id ? { id } : {}) } },
    onUpdate: ({ editor }) => onChange(JSON.parse(JSON.stringify(editor.getJSON()))),
  });
  if (!editor) return <div className="h-[340px] animate-pulse rounded-2xl bg-white ring-1 ring-line" />;

  const setLink = () => {
    const prev = editor.getAttributes("link").href ?? "";
    const url = window.prompt("Link address (https://…, mailto:… or a site path like /news)", prev);
    if (url === null) return;
    if (!url) { editor.chain().focus().unsetLink().run(); return; }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(url)) { toast("error", "Links must start with https://, mailto: or /"); return; }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const importWord = async (f?: File) => {
    if (!f) return;
    const hasText = editor.getText().trim().length > 0;
    if (hasText) {
      const c = await confirm({ title: "Replace the article text?", body: "Importing a Word document replaces the current article content. You can restore earlier versions from the history.", confirm: "Import and replace" });
      if (!c.ok) { if (fileRef.current) fileRef.current.value = ""; return; }
    }
    setImporting(true);
    const fd = new FormData();
    fd.append("file", f);
    let r: any;
    try { r = await api("/api/admin/import-docx", { form: fd }); } catch (e: any) { r = { ok: false, message: e?.message ?? "Import failed." }; }
    setImporting(false);
    if (fileRef.current) fileRef.current.value = "";
    if (!r.ok) { toast("error", r.message); return; }
    editor.commands.setContent(r.body, true);
    onChange(JSON.parse(JSON.stringify(editor.getJSON())));
    toast("ok", `Imported “${f.name}”${r.images?.length ? ` with ${r.images.length} image(s) added to the media library` : ""}. Check headings and formatting before saving.`);
  };

  const B = ({ on, active, label, children }: { on: () => void; active?: boolean; label: string; children: React.ReactNode }) => (
    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={on} aria-label={label} title={label} aria-pressed={active} className={cn("grid h-9 w-9 place-items-center rounded-lg transition-colors", active ? "bg-forest text-white" : "text-forest-900 hover:bg-paper")}>{children}</button>
  );

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line focus-within:ring-2 focus-within:ring-forest">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-white px-2 py-1.5" role="toolbar" aria-label="Formatting">
        <B label="Bold" on={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}><Bold className="h-4 w-4" /></B>
        <B label="Italic" on={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}><Italic className="h-4 w-4" /></B>
        <span className="mx-1 h-6 w-px bg-line" />
        <B label="Heading" on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}><Heading2 className="h-4 w-4" /></B>
        <B label="Subheading" on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}><Heading3 className="h-4 w-4" /></B>
        <B label="Bulleted list" on={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}><List className="h-4 w-4" /></B>
        <B label="Numbered list" on={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}><ListOrdered className="h-4 w-4" /></B>
        <B label="Quote" on={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}><Quote className="h-4 w-4" /></B>
        <B label="Divider" on={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="h-4 w-4" /></B>
        <span className="mx-1 h-6 w-px bg-line" />
        <B label="Add link" on={setLink} active={editor.isActive("link")}><Link2 className="h-4 w-4" /></B>
        {editor.isActive("link") && <B label="Remove link" on={() => editor.chain().focus().unsetLink().run()}><Unlink className="h-4 w-4" /></B>}
        <B label="Insert image" on={() => setPicker(true)}><ImagePlus className="h-4 w-4" /></B>
        <span className="mx-1 h-6 w-px bg-line" />
        <B label="Undo" on={() => editor.chain().focus().undo().run()}><Undo2 className="h-4 w-4" /></B>
        <B label="Redo" on={() => editor.chain().focus().redo().run()}><Redo2 className="h-4 w-4" /></B>
        {allowWordImport && (
          <>
            <input ref={fileRef} type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(e) => importWord(e.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} className="ml-auto inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-sm font-medium text-forest-900 ring-1 ring-line hover:ring-forest/30" disabled={importing}>
              {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />} Import Word document
            </button>
          </>
        )}
      </div>
      <EditorContent editor={editor} />
      <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={(ms) => ms.forEach((m) => editor.chain().focus().setImage({ src: m.url, alt: m.alt }).run())} />
    </div>
  );
}
