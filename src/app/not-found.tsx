import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-[70vh] flex-col justify-center py-16">
      <p className="eyebrow">404</p>
      <h1 className="serif mt-2 text-4xl">This page is not in the chart.</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-soft)]">
        The link is either wrong or the entry was never here. The library, the reports and the tools all still exist —
        start from one of those.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="btn-gold">Home</Link>
        <Link href="/index" className="btn-ghost">Library</Link>
        <Link href="/reports" className="btn-ghost">Reports</Link>
        <Link href="/app/tools" className="btn-ghost">Tools</Link>
      </div>
    </main>
  );
}
