import Link from "next/link";
import { libraryStats } from "@/lib/library";
import { learnTotals } from "@/lib/catalog";

export function SiteFooter() {
  const stats = libraryStats();
  return (
    <footer className="mt-20 border-t border-[var(--line)] py-12">
      <div className="wrap grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="serif text-lg">Vedic Samay</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">
            A chart-grounded jyotiṣa workspace: the classical texts implemented as software, with every calculation shown
            and every rule printed next to its output.
          </p>
          <p className="mt-4 text-xs text-[var(--ink-soft)]">
            {stats.entries} library entries · {learnTotals.programs ?? 6} learning programs · {learnTotals.lessons ?? 0} lessons
          </p>
        </div>
        <div>
          <p className="eyebrow mb-3">Study</p>
          <ul className="space-y-2 text-sm text-[var(--ink-soft)]">
            <li><Link href="/index">Library index</Link></li>
            <li><Link href="/discipline/astrology">Astrology</Link></li>
            <li><Link href="/discipline/palmistry">Palmistry</Link></li>
            <li><Link href="/discipline/numerology">Numerology</Link></li>
            <li><Link href="/discipline/vastu">Vāstu</Link></li>
            <li><Link href="/learn">Programs</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Workspace</p>
          <ul className="space-y-2 text-sm text-[var(--ink-soft)]">
            <li><Link href="/reports">Reports</Link></li>
            <li><Link href="/app/tools/chart">Kundli</Link></li>
            <li><Link href="/app/tools/panchang">Panchang</Link></li>
            <li><Link href="/app/tools/muhurat">Muhurat</Link></li>
            <li><Link href="/app/credits">Credits</Link></li>
            <li><Link href="/api-docs">API</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-6 text-xs text-[var(--ink-soft)]">
        <p>© {new Date().getFullYear()} Vedic Samay. An independent implementation of classical jyotiṣa rules.</p>
        <div className="flex gap-4">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/contact-us">Contact</Link>
          <Link href="/rss.xml">RSS</Link>
        </div>
      </div>
    </footer>
  );
}
