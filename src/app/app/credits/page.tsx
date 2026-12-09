import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { balanceOf, ledgerOf } from "@/lib/store";
import { packs } from "@/lib/catalog";
import { buyCreditsAction } from "@/lib/actions";
import { fmtDateTime } from "@/lib/format";
import { TOOLS } from "@/lib/tools/defs";

export const metadata = { title: "Credits" };

export default async function CreditsPage({ searchParams }: { searchParams: Promise<{ bought?: string; error?: string }> }) {
  const { bought, error } = await searchParams;
  const user = await requireUser();
  const balance = balanceOf(user.id);
  const ledger = ledgerOf(user.id);
  const spent = ledger.filter((entry) => entry.units < 0).reduce((sum, entry) => sum + Math.abs(entry.units), 0);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Credits</p>
        <h1 className="serif mt-1 text-3xl">Local ledger</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-soft)]">
          Credits are a local bookkeeping unit on this installation. No payment gateway is connected: packs credit the
          ledger directly and nothing is charged to anyone.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <p className="eyebrow">Balance</p>
          <p className="serif mt-1 text-4xl">{balance}</p>
        </div>
        <div className="panel p-5">
          <p className="eyebrow">Spent</p>
          <p className="serif mt-1 text-4xl">{spent}</p>
        </div>
        <div className="panel p-5">
          <p className="eyebrow">Entries</p>
          <p className="serif mt-1 text-4xl">{ledger.length}</p>
        </div>
      </div>

      {bought ? <p className="text-sm text-[var(--gold-deep)]">Pack added to the ledger.</p> : null}
      {error ? <p className="text-sm text-[var(--destructive)]">That pack value was not valid.</p> : null}

      <section>
        <h2 className="serif text-xl">Packs</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {packs.map((pack) => (
            <form key={pack.credits} action={buyCreditsAction} className="panel p-4">
              <input type="hidden" name="units" value={pack.credits} />
              <p className="eyebrow">{pack.label}</p>
              <p className="serif mt-1 text-3xl">{pack.credits}</p>
              <p className="text-xs text-[var(--ink-soft)]">credits</p>
              <p className="mt-2 text-xs text-[var(--ink-soft)]">
                {pack.price !== null ? `₹${pack.price}` : "Price not configured — credited locally at no cost"}
              </p>
              <button type="submit" className="btn-ghost mt-3 w-full">Add to ledger</button>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="serif text-xl">What things cost</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOOLS.filter((tool) => tool.cost > 0).map((tool) => (
            <Link key={tool.key} href={`/app/tools/${tool.key}`} className="chip chip-gold">
              {tool.name} · {tool.cost}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="serif text-xl">Ledger</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr><th>When</th><th>Type</th><th>Units</th><th>Reason</th></tr>
            </thead>
            <tbody>
              {ledger.map((entry) => (
                <tr key={entry.id}>
                  <td className="whitespace-nowrap">{fmtDateTime(entry.createdAt)}</td>
                  <td className="capitalize">{entry.type}</td>
                  <td className={entry.units < 0 ? "text-[var(--destructive)]" : "text-[var(--gold-deep)]"}>
                    {entry.units > 0 ? `+${entry.units}` : entry.units}
                  </td>
                  <td>{entry.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!ledger.length ? <p className="mt-2 text-sm text-[var(--ink-soft)]">No ledger entries yet.</p> : null}
      </section>
    </div>
  );
}
