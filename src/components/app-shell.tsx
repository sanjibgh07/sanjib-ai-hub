import Link from "next/link";
import { signOutAction } from "@/lib/actions";
import { balanceOf, type User } from "@/lib/store";

const groups: { title: string; items: { href: string; label: string }[] }[] = [
  {
    title: "Workspace",
    items: [
      { href: "/app", label: "Overview" },
      { href: "/app/reports", label: "Reports" },
      { href: "/app/history", label: "History" },
      { href: "/app/profiles", label: "Profiles" },
    ],
  },
  {
    title: "Daily",
    items: [
      { href: "/app/tools/panchang", label: "Panchang" },
      { href: "/app/tools/daycast", label: "Day cast" },
      { href: "/app/tools/muhurat", label: "Muhurat" },
      { href: "/app/tools/waqt", label: "Waqt" },
      { href: "/app/tools/vrask-now", label: "Nowcast" },
    ],
  },
  {
    title: "Chart",
    items: [
      { href: "/app/tools/chart", label: "Kundli" },
      { href: "/app/tools/dasha", label: "Dasha" },
      { href: "/app/tools/kp", label: "KP sub-lords" },
      { href: "/app/tools/nakshatra", label: "Nakshatra" },
      { href: "/app/tools/btr", label: "Rectification" },
    ],
  },
  {
    title: "Guidance",
    items: [
      { href: "/app/tools/oracle", label: "Oracle" },
      { href: "/app/tools/cards", label: "Vedic cards" },
      { href: "/app/tools/karmic", label: "Karmic answer" },
      { href: "/app/tools/remedies", label: "Remedies" },
      { href: "/app/tools/lal-kitab", label: "Lal Kitab" },
    ],
  },
  {
    title: "Study",
    items: [
      { href: "/app/learn", label: "Programs" },
      { href: "/index", label: "Library" },
      { href: "/app/apps", label: "Apps" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/app/credits", label: "Credits" },
      { href: "/app/settings", label: "Settings" },
      { href: "/app/reseller", label: "Reseller" },
      { href: "/app/tools", label: "All tools" },
    ],
  },
];

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const balance = balanceOf(user.id);
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[100rem] items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="serif text-lg">Vedic Samay</Link>
            <span className="chip hidden sm:inline-flex">App</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/app/credits" className="chip chip-gold">{balance} credits</Link>
            <span className="hidden text-[var(--ink-soft)] sm:inline">{user.name}</span>
            <form action={signOutAction}>
              <button type="submit" className="btn-ghost !px-3 !py-1.5 text-xs">Sign out</button>
            </form>
          </div>
        </div>
        <nav className="flex gap-3 overflow-x-auto px-4 pb-2 text-xs lg:hidden">
          {groups.flatMap((group) => group.items).slice(0, 10).map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap text-[var(--ink-soft)]">{item.label}</Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-[100rem] gap-8 px-4 py-6">
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="sticky top-20 space-y-6">
            {groups.map((group) => (
              <div key={group.title}>
                <p className="eyebrow mb-2">{group.title}</p>
                <ul className="space-y-1 text-sm">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="block rounded-md px-2 py-1 text-[var(--ink-soft)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--ink)]">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
