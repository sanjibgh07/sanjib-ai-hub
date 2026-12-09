import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { signInAction, signUpAction } from "@/lib/actions";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing: "Enter both your email and password.",
  invalid: "That email and password do not match an account.",
  weak: "A password needs at least 8 characters.",
  exists: "An account already exists for that email — sign in instead.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string; next?: string }>;
}) {
  const { mode, error, next } = await searchParams;
  const user = await currentUser();
  if (user) redirect(next && next.startsWith("/") ? next : "/app");
  const signup = mode === "signup";

  return (
    <main className="wrap grid min-h-screen items-center gap-10 py-12 lg:grid-cols-[1fr_420px]">
      <div className="max-w-lg">
        <Link href="/" className="serif text-xl">Vedic Samay</Link>
        <h1 className="serif mt-8 text-4xl leading-tight">
          {signup ? "Create an account." : "Sign in to your chart."}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-soft)]">
          Your profiles, saved charts, generated reports and the credit ledger live in a JSON database on this machine.
          Nothing is sent to a third party and there is no password reset email — losing the password means starting over.
        </p>
        <div className="panel mt-6 p-4 text-sm">
          <p className="eyebrow mb-2">Demo account</p>
          <p className="text-[var(--ink-soft)]">
            <code className="rounded bg-[var(--muted)] px-1.5 py-0.5">demo@vedic.local</code> /{" "}
            <code className="rounded bg-[var(--muted)] px-1.5 py-0.5">demo1234</code> — 7 welcome credits, one sample profile.
          </p>
        </div>
        <ul className="mt-6 space-y-1.5 text-sm text-[var(--ink-soft)]">
          <li>· 27 calculator tools, 34 written reports, 24 reading cards</li>
          <li>· 800-entry study library with personal notes</li>
          <li>· Every result is reproducible from the same birth data</li>
        </ul>
      </div>

      <div className="panel p-6">
        <div className="flex gap-2 border-b border-[var(--line)] pb-3 text-sm">
          <Link href="/login" className={signup ? "text-[var(--ink-soft)]" : "font-medium text-[var(--ink)]"}>Sign in</Link>
          <span className="text-[var(--ink-soft)]">·</span>
          <Link href="/login?mode=signup" className={signup ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]"}>Create account</Link>
        </div>

        {error ? <p className="mt-3 text-sm text-[var(--destructive)]">{ERRORS[error] ?? "Something went wrong."}</p> : null}

        {signup ? (
          <form action={signUpAction} className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="name">Name</label>
              <input id="name" name="name" className="field" autoComplete="name" placeholder="Your name" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" className="field" autoComplete="email" required />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" className="field" autoComplete="new-password" minLength={8} required />
              <p className="mt-1 text-xs text-[var(--ink-soft)]">At least 8 characters. Stored as a scrypt hash, never in plain text.</p>
            </div>
            <button type="submit" className="btn-gold w-full">Create account · 7 credits</button>
          </form>
        ) : (
          <form action={signInAction} className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" className="field" autoComplete="email" defaultValue="demo@vedic.local" required />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" className="field" autoComplete="current-password" defaultValue="demo1234" required />
            </div>
            <button type="submit" className="btn-gold w-full">Sign in</button>
          </form>
        )}

        <p className="mt-4 text-xs leading-relaxed text-[var(--ink-soft)]">
          No Google sign-in and no OAuth callback: this installation uses a local cookie session so that the whole app
          runs without external credentials.
        </p>
      </div>
    </main>
  );
}
