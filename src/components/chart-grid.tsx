import type { ToolBlock } from "@/lib/tools/schema";

type Cell = Extract<ToolBlock, { kind: "chart-grid" }>["cells"][number];

const NORTH: Record<number, { points: string; x: number; y: number }> = {
  1: { points: "200,0 100,100 200,200 300,100", x: 200, y: 110 },
  2: { points: "0,0 200,0 100,100", x: 92, y: 40 },
  3: { points: "0,0 100,100 0,200", x: 40, y: 96 },
  4: { points: "0,200 100,100 200,200 100,300", x: 100, y: 210 },
  5: { points: "0,200 100,300 0,400", x: 40, y: 310 },
  6: { points: "0,400 100,300 200,400", x: 92, y: 372 },
  7: { points: "200,400 100,300 200,200 300,300", x: 200, y: 300 },
  8: { points: "200,400 300,300 400,400", x: 308, y: 372 },
  9: { points: "400,400 300,300 400,200", x: 360, y: 310 },
  10: { points: "400,200 300,300 200,200 300,100", x: 300, y: 210 },
  11: { points: "400,200 300,100 400,0", x: 360, y: 96 },
  12: { points: "400,0 300,100 200,0", x: 308, y: 40 },
};

const SOUTH_LAYOUT: (number | null)[] = [12, 1, 2, 3, 11, null, null, 4, 10, null, null, 5, 9, 8, 7, 6];

const SIGNS_SHORT = ["Ar", "Ta", "Ge", "Ca", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];

export function ChartGrid({ cells, style = "north", label }: { cells: Cell[]; style?: "north" | "south"; label?: string }) {
  const byHouse = new Map(cells.map((cell) => [cell.house, cell]));
  const bySign = new Map(cells.map((cell) => [cell.signIndex, cell]));

  if (style === "south") {
    return (
      <figure className="panel p-3">
        {label ? <figcaption className="eyebrow mb-2">{label}</figcaption> : null}
        <div className="grid grid-cols-4 gap-1" style={{ aspectRatio: "1 / 1" }}>
          {SOUTH_LAYOUT.map((sign, index) => {
            if (sign === null) {
              return <div key={`blank-${index}`} className="rounded-md bg-[var(--muted)]/60" />;
            }
            const cell = bySign.get(sign);
            return (
              <div key={`sign-${sign}`} className="relative rounded-md border border-[var(--line)] bg-[var(--surface)] p-1.5">
                <span className="absolute right-1.5 top-1 text-[0.6rem] tracking-wide text-[var(--ink-soft)]">{SIGNS_SHORT[sign - 1]}</span>
                <div className="mt-3 flex flex-wrap gap-x-1 text-[0.72rem] leading-tight">
                  {cell?.planets.map((planet) => (
                    <span key={planet} className="font-medium">{planet.slice(0, 2)}</span>
                  ))}
                </div>
                {cell?.house === 1 ? <span className="absolute bottom-1 left-1.5 text-[0.55rem] font-semibold text-[var(--gold-deep)]">ASC</span> : null}
              </div>
            );
          })}
        </div>
      </figure>
    );
  }

  return (
    <figure className="panel p-3">
      {label ? <figcaption className="eyebrow mb-2">{label}</figcaption> : null}
      <svg viewBox="-8 -8 416 416" className="w-full" role="img" aria-label={label ?? "Birth chart"}>
        <rect x="0" y="0" width="400" height="400" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
        {Object.entries(NORTH).map(([house, geometry]) => (
          <polygon key={house} points={geometry.points} fill="none" stroke="var(--line)" strokeWidth="1.2" />
        ))}
        {Object.entries(NORTH).map(([house, geometry]) => {
          const cell = byHouse.get(Number(house));
          const planets = cell?.planets ?? [];
          const isAscendant = Number(house) === 1;
          return (
            <g key={`label-${house}`}>
              <text x={geometry.x} y={geometry.y - 6} textAnchor="middle" fontSize="9" fill="var(--ink-soft)">
                {house}
                {isAscendant ? " · ASC" : ""}
              </text>
              {planets.map((planet, index) => (
                <text
                  key={planet}
                  x={geometry.x}
                  y={geometry.y + 8 + index * 12}
                  textAnchor="middle"
                  fontSize="12"
                  fill="var(--ink)"
                  fontWeight="600"
                >
                  {planet.slice(0, 2)}
                </text>
              ))}
              {planets.length === 0 ? (
                <text x={geometry.x} y={geometry.y + 10} textAnchor="middle" fontSize="9" fill="var(--ink-soft)">
                  {cell?.sign.slice(0, 3) ?? ""}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
