import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { balanceOf } from "@/lib/store";

const links = [
  { href: "/index", label: "Library" },
  { href: "/reports", label: "Reports" },
  { href: "/learn", label: "Learn" },
  { href: "/spiritual-weather", label: "Weather" },
  { href: "/products", label: "Products" },
  { href: "/consultation", label: "Consultation" },
  { href: "/api-docs", label: "API" },
];

export async function SiteHeader() {
  const user = await currentUser();
  const balance = user ? balanceOf(user.id) : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/92 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="serif text-xl tracking-tight">Vedic Samay</span>
          <span className="hidden text-[0.62rem] uppercase tracking-[0.3em] text-[var(--gold-deep)] sm:inline">Jyotiṣa</span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="chip chip-gold hidden sm:inline-flex">{balance} credits</span>
              <Link href="/app" className="btn-gold">Open app</Link>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Sign in</Link>
              <Link href="/login?mode=signup" className="btn-gold hidden sm:inline-flex">Create account</Link>
            </>
          )}
        </div>
      </div>
      <div className="wrap flex gap-4 overflow-x-auto pb-2 text-xs lg:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="whitespace-nowrap text-[var(--ink-soft)]">
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
