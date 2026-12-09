import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { historyOf, ledgerOf } from "@/lib/store";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "History" };

export default async function HistoryPage() {
  const user = await requireUser();
  const history = historyOf(user.id, 200);
  const ledger = ledgerOf(user.id);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">History</p>
        <h1 className="serif mt-1 text-3xl">Everything you have run</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">{history.length} calculations recorded on this machine.</p>
      </header>

      <section>
        <h2 className="serif text-xl">Calculations</h2>
        {history.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Tool</th>
                  <th>Title</th>
                  <th>Detail</th>
                  <th>Credits</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap">{fmtDateTime(entry.createdAt)}</td>
                    <td className="whitespace-nowrap uppercase tracking-wide text-xs text-[var(--ink-soft)]">{entry.kind}</td>
                    <td className="font-medium">{entry.title}</td>
                    <td className="text-[var(--ink-soft)]">{entry.detail}</td>
                    <td>{entry.credits > 0 ? `−${entry.credits}` : "free"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--ink-soft)]">
            Nothing yet. <Link href="/app/tools" className="underline">Run a tool</Link> and it lands here.
          </p>
        )}
      </section>

      <section>
        <h2 className="serif text-xl">Ledger</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Type</th>
                <th>Units</th>
                <th>Reason</th>
              </tr>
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
      </section>
    </div>
  );
}
