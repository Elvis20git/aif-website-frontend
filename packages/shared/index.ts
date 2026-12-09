/** Shared between the public site and the admin. The Django API reads sections.json directly. */
import schema from "./sections.json";

export type FieldType = "text" | "textarea" | "paragraphs" | "strings" | "number" | "boolean" | "select" | "url" | "link" | "image" | "images" | "list" | "richtext" | "date" | "slug" | "document";
export type Field = { name: string; label: string; type: FieldType; required?: boolean; help?: string; max?: number; options?: { value: string; label: string }[]; fields?: Field[]; itemLabel?: string };
export type SectionType = { label: string; description?: string; fields: Field[] };
export const SECTION_TYPES = schema.sectionTypes as unknown as Record<string, SectionType>;

export type ImageRef = { id: number; src: string; srcSet: string; alt: string; width: number | null; height: number | null } | null;
export type Link = { label: string; href: string } | null;

export const STATUS_LABEL: Record<string, string> = { draft: "Draft", published: "Published", unpublished: "Not published", archived: "Archived" };

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function emptyValue(f: Field): unknown {
  switch (f.type) {
    case "boolean": return false;
    case "number": return null;
    case "list": case "images": case "strings": case "paragraphs": return [];
    case "image": case "document": case "link": return null;
    case "richtext": return { type: "doc", content: [{ type: "paragraph" }] };
    default: return "";
  }
}
export const emptySection = (type: string) => Object.fromEntries((SECTION_TYPES[type]?.fields ?? []).map((f) => [f.name, emptyValue(f)]));
