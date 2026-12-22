/** How many cells each model needs, level by level: the vertex cells stay at seven, the coverage grows with the area. */
import coverage from "../../generated/example/cell-indexed-coverage.json";
import shape from "../../generated/example/cell-indexed-polygon.json";
import rebuilt from "../../generated/example/cell-indexed-vertices.json";
import { Spots } from "../../kit/Chart";
import { Claim, numberIn, Takeaway, useFocusWhenItScrolls } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { useLevel } from "./state";

// The drawing of the frame: one column for each level, and as many units for each power of ten.
const [LEFT, RIGHT, BOTTOM, TOP] = [54, 500, 200, 16];
const FIRST = coverage[0]!.level;
const LAST = coverage[coverage.length - 1]!.level;
const X = (level: number) => LEFT + ((level - FIRST) * (RIGHT - LEFT)) / (LAST - FIRST);
const Y = (cells: number) => BOTTOM - ((BOTTOM - TOP) / 9) * Math.log10(cells);
const at = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const vertexCells = (level: number) => rebuilt.find((one) => one.level === level)!.cells;
const PLACE = { width: 520, height: 240, x: (value: number) => value, y: (value: number) => value, left: 0, right: 520, top: 0, bottom: 240 };

export default function Count({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [level, chooseLevel] = useLevel();
  const table = useFocusWhenItScrolls();
  const counted = coverage.filter((one) => one.counted);
  const estimated = coverage.filter((one, i) => !one.counted || coverage[i + 1]?.counted === false);
  const line = (rows: typeof coverage) => "M" + rows.map((one) => at(X(one.level), Y(one.cells))).join(" L");
  const finest = coverage[coverage.length - 1]!;
  // The level whose cells are of 1 m², where the number of cells is about the area in square meters.
  const meter = coverage.find((one) => one.side === "1 m") ?? coverage[0]!;
  const method = (one: (typeof coverage)[number]) => (one.counted ? w("counted", "contada") : w("estimated", "estimada"));
  const spots = coverage.map((one) => ({
    id: String(one.level),
    at: [X(one.level), Y(one.cells)] as const,
    label: w(
      `Level ${one.level}: ${vertexCells(one.level)} vertex cells, ${one.count} coverage cells, ${one.counted ? "counted" : "estimated"}`,
      `Nível ${one.level}: ${vertexCells(one.level)} células dos vértices, ${num(one.count)} células da cobertura, ${one.counted ? "contadas" : "estimadas"}`,
    ),
  }));

  return (
    <>
      <div class="il-chart ex-chart">
        <p class="ttl">{w("Cells per level, log scale", "Células por nível, escala logarítmica")}</p>
        <p class="sub">{w("Vertex cells stay at seven; coverage multiplies by 4 or 25 per level.", "As células dos vértices ficam em sete; a cobertura se multiplica por 4 ou 25 a cada nível.")}</p>
        <Spots scale={PLACE} label={w("Levels", "Níveis")} spots={spots} chosen={String(level)} choose={(id) => chooseLevel(Number(id))}>
          <svg
            viewBox="0 0 520 240"
            style="width:100%;height:auto"
            role="img"
            aria-label={w(
              `Number of cells per level: vertex cells stay at seven, coverage grows from ${coverage[0]!.count} to about ${finest.count.split(",")[0]} million`,
              `Número de células por nível: as células dos vértices ficam em sete, a cobertura cresce de ${num(coverage[0]!.count)} para cerca de ${finest.count.split(",")[0]} milhões`,
            )}
          >
            {(
              [
                [1, "1"],
                [1e3, "1k"],
                [1e6, "1M"],
                [1e9, "1G"],
              ] as const
            ).map(([value, text]) => (
              <>
                <path class="grid" d={`M${LEFT} ${Y(value).toFixed(1)} H${RIGHT}`} />
                <text x="46" y={(Y(value) + 4).toFixed(1)} text-anchor="end">
                  {text}
                </text>
              </>
            ))}
            <text class="ax-y" x="8" y="8" text-anchor="start">
              {w("cells", "células")}
            </text>
            <path class="axis" d={`M${LEFT} ${BOTTOM} H${RIGHT}`} />
            {coverage.map((one) => (
              <text x={X(one.level).toFixed(1)} y="218" text-anchor="middle">
                {one.level}
              </text>
            ))}
            <text class="ax-x" x={RIGHT} y="238" text-anchor="end">
              {w("level", "nível")}
            </text>
            <path d={line(counted)} fill="none" stroke="var(--series-1)" stroke-width="2.5" />
            <path d={line(estimated)} fill="none" stroke="var(--series-1)" stroke-width="2" stroke-dasharray="5 4" />
            <path d={"M" + coverage.map((one) => at(X(one.level), Y(vertexCells(one.level)))).join(" L")} fill="none" stroke="var(--series-3)" stroke-width="2.5" />
            {coverage.map((one) => (
              <circle cx={X(one.level).toFixed(1)} cy={Y(one.cells).toFixed(1)} r="4.5" fill={one.counted ? "var(--series-1)" : "var(--surface)"} stroke="var(--series-1)" stroke-width="2" />
            ))}
            {coverage.map((one) => (
              <circle cx={X(one.level).toFixed(1)} cy={Y(vertexCells(one.level)).toFixed(1)} r="4.5" fill="var(--series-3)" stroke="var(--surface)" stroke-width="1.5" />
            ))}
          </svg>
        </Spots>
        <ul class="il-legend">
          <li>
            <i style="background:var(--series-3)" />
            {w("vertex cells", "células dos vértices")}
          </li>
          <li>
            <i style="background:var(--series-1)" />
            {w("coverage, counted", "cobertura, contada")}
          </li>
          <li>
            <i style="background:var(--surface);box-shadow:inset 0 0 0 2px var(--series-1)" />
            {w("coverage, estimated", "cobertura, estimada")}
          </li>
        </ul>
      </div>
      <div class="il-table-wrap" style="margin-top:12px" tabIndex={0} ref={table}>
        <table class="il-table">
          <thead>
            <tr>
              <th scope="col">{w("Level", "Nível")}</th>
              <th scope="col" class="num">
                {w("Vertex cells", "Células dos vértices")}
              </th>
              <th scope="col" class="num">
                {w("Coverage cells", "Células da cobertura")}
              </th>
              <th scope="col">{w("Method", "Método")}</th>
            </tr>
          </thead>
          <tbody>
            {coverage.map((one) => (
              <tr class={one.level === level ? "on" : undefined}>
                <td>{one.level}</td>
                <td class="num">{vertexCells(one.level)}</td>
                <td class="num">{num(one.count)}</td>
                <td>{method(one)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="il-note">
        {w(
          `Level ${LAST}, estimated: the geodesic area of the polygon divided by 1 cm². Counted one by one over the stored geometry, whose vertices are the centroids of the vertex cells, the cells are ${shape.blob.count}: ${shape.blob.fewer} fewer (Proposal › Registration).`,
          `Nível ${LAST}, estimado: a área geodésica do polígono dividida por 1 cm². Contadas uma a uma sobre a geometria guardada, cujos vértices são os centroides das células dos vértices, as células são ${num(shape.blob.count)}: ${num(shape.blob.fewer)} a menos (Proposta › Registro).`,
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            At <Claim show={() => chooseLevel(meter.level)}>level {meter.level}</Claim>, the coverage holds {meter.count} cells of 1 m², about the area in m²; at <Claim show={() => chooseLevel(LAST)}>level {LAST}</Claim> it would need
            about {finest.count} cells. The vertex cells stay at seven.
          </>,
          <>
            No <Claim show={() => chooseLevel(meter.level)}>nível {meter.level}</Claim>, a cobertura tem {num(meter.count)} células de 1 m², mais ou menos a área em m²; no <Claim show={() => chooseLevel(LAST)}>nível {LAST}</Claim>{" "}
            precisaria de cerca de {num(finest.count)} células. As células dos vértices ficam em sete.
          </>,
        )}
      </Takeaway>
    </>
  );
}
