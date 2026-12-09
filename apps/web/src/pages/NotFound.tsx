import { Cta } from "@/components/Cta";

export function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-forest-900 pt-24 text-white">
      <div className="shell">
        <p className="eyebrow text-maize-200">Page not found</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-display-md font-medium">This page isn’t on the menu.</h1>
        <div className="mt-10"><Cta href="/" variant="light">Back to home</Cta></div>
      </div>
    </section>
  );
}
