import { ChartGrid } from "@/components/chart-grid";
import type { ToolResult } from "@/lib/tools/schema";

export function ResultView({ result }: { result: ToolResult }) {
  return (
    <article className="space-y-6">
      <header className="space-y-1">
        <p className="eyebrow">{result.title}</p>
        <h2 className="serif text-2xl leading-tight">{result.subtitle}</h2>
        <div className="flex flex-wrap gap-2 pt-1">
          {result.meta.map((item) => (
            <span key={item} className="chip">{item}</span>
          ))}
        </div>
      </header>

      {result.blocks.map((block, index) => {
        if (block.kind === "facts") {
          return (
            <dl key={index} className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {block.items.map((item) => (
                <div key={item.label} className="border-b border-[var(--line)] pb-2">
                  <dt className="text-[0.68rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">{item.label}</dt>
                  <dd className="text-[0.95rem] leading-snug">{item.value}</dd>
                </div>
              ))}
            </dl>
          );
        }
        if (block.kind === "table") {
          return (
            <div key={index} className="space-y-2">
              {block.title ? <h3 className="serif text-lg">{block.title}</h3> : null}
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      {block.columns.map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((value, columnIndex) => (
                          <td key={columnIndex} className={columnIndex === 0 ? "font-medium" : undefined}>{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        if (block.kind === "list") {
          const Tag = block.style === "number" ? "ol" : "ul";
          return (
            <div key={index} className="space-y-2">
              <h3 className="serif text-lg">{block.title}</h3>
              <Tag className={`space-y-1.5 pl-5 ${block.style === "number" ? "list-decimal" : "list-disc"}`}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="text-[0.95rem] leading-relaxed">{item}</li>
                ))}
              </Tag>
            </div>
          );
        }
        if (block.kind === "text") {
          return (
            <div key={index} className="prose-v max-w-none text-[0.98rem]">
              {block.title ? <h3 className="serif !mt-0 text-lg">{block.title}</h3> : null}
              {block.paragraphs.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="!mb-3">{paragraph}</p>
              ))}
            </div>
          );
        }
        if (block.kind === "score") {
          const percent = Math.max(0, Math.min(100, (block.value / block.max) * 100));
          return (
            <div key={index} className="panel p-4">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow">{block.label}</span>
                <span className="serif text-2xl">{block.value}/{block.max}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                <div className="h-full rounded-full" style={{ width: `${percent}%`, background: "var(--gold)" }} />
              </div>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">{block.note}</p>
            </div>
          );
        }
        if (block.kind === "chart-grid") {
          return <ChartGrid key={index} cells={block.cells} label={block.label} />;
        }
        return null;
      })}

      <p className="src-note">
        Calculated on this server. No third-party astrology service was called, and no personal data left this machine.
      </p>
    </article>
  );
}
