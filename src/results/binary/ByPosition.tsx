/** The bytes of the same contour against the ones at the equator, for four longitudes. */
import { Axes, Chart, Dots, Line, scale, type Point } from "../../kit/Chart";
import { Choice, Facts, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Longitude, Position } from "./data";

const LONGITUDES = ["1", "47", "100", "160"] as const;
const LINE: Record<Longitude, string> = { "1": "s1", "47": "s2", "100": "s3", "160": "s4" };
const s = scale({ width: 540, height: 250, x: [-2, 82], y: [-1, 3.5], left: 50, right: 58 });

export default function ByPosition({ lang, positions }: { lang: Lang; positions: readonly Pick<Position, "longitude" | "latitude" | "change">[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice("west", LONGITUDES, "160");
  const lines = LONGITUDES.map((west) => ({
    west,
    line: positions.filter(({ longitude }) => longitude === west),
    points: positions.filter(({ longitude }) => longitude === west).map(({ latitude, change }): Point => [Number(latitude.replace("-", ".")), value(change)]),
  }));
  const ends = lines.map(({ west, points }) => ({ west, x: s.x(points.at(-1)![0]), y: s.y(points.at(-1)![1]) + 4 })).toSorted((one, other) => one.y - other.y);
  ends.forEach((end, i) => (end.y = i ? Math.max(end.y, ends[i - 1]!.y + 15) : end.y));
  const look = (west: Longitude) => (west === chosen ? "on" : "dim");
  const last = lines.find(({ west }) => west === chosen)!.line.at(-1)!;
  return (
    <>
      <div class="rs-fig">
        <Chart scale={s} alt={w("Bytes relative to the equator, by latitude, for four longitudes.", "Bytes em relação ao equador, por latitude, em quatro longitudes.")}>
          <Axes scale={s} x={[0, 10, 22, 35, 50, 65, 80]} y={[-1, 0, 1, 2, 3]} xName="latitude, ° S" yName={w("bytes vs equator (%)", "bytes em relação ao equador (%)")} yText={(change) => (change ? `${change > 0 ? "+" : ""}${change}%` : "0")} />
          {lines.map(({ west, points }) => (
            <>
              <Line scale={s} points={points} class={`${LINE[west]} ${look(west)}`} />
              <Dots scale={s} points={points} class={`${LINE[west]} ${look(west)}`} radius={3.5} />
            </>
          ))}
          {ends.map(({ west, x, y }) => (
            <text key={west} x={(x + 8).toFixed(1)} y={y.toFixed(1)} text-anchor="start" class={`t ${look(west)}`}>
              {west}° W
            </text>
          ))}
        </Chart>
      </div>
      <Choice label="Longitude" look="chips" options={LONGITUDES.map((id) => ({ id, label: `${id}° W` }))} chosen={chosen} choose={choose} />
      <Facts>{[[w(`From the equator to ${last.latitude}° S`, `Do equador a ${last.latitude}° S`), num(last.change)]]}</Facts>
    </>
  );
}
