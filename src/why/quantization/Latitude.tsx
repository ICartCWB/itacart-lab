/** Along a meridian, the region of seven decimals narrows; the finest cell keeps its area and changes its shape. */
import example from "../../generated/example/quantization-latitude.json";
import { scale } from "../../kit/Chart";
import { Choice, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { useChoice, useWhole } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const { meridians, regions, cells } = example;
const MERIDIANS = ["1w", "zoo", "120w"] as const;
const LAST = regions.length - 1;
/** The widest cell, near the pole at 120° W, is 250 units wide: this box has a margin around it, and the two drawings have the same. */
const BOX = "-22 -22 264 264";
const s = scale({ width: 520, height: 230, x: [0, LAST], y: [0, 1.4], left: 46, right: 20, top: 16, bottom: 34 });

export default function Latitude({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [meridian, chooseMeridian] = useChoice("meridian", MERIDIANS, "1w");
  const [latitude, chooseLatitude] = useWhole("latitude", 0, LAST, 41);
  const region = regions[latitude]!;
  const cell = cells[meridian][latitude]!;

  const said = {
    region: w("7-decimal region, if rounded", "Região de 7 casas, se arredondada"),
    cell: w("Level-13 cell", "Célula de nível 13"),
    chart: w("The 7-decimal region shrinks toward the pole; the level-13 cell stays at 1 cm².", "A região de 7 casas encolhe rumo ao polo; a célula de nível 13 fica em 1 cm²."),
  };
  const mark = (value: number, color: string) => <circle cx={s.x(latitude).toFixed(1)} cy={s.y(value).toFixed(1)} r="5" fill={color} stroke="var(--surface)" stroke-width="2" />;

  return (
    <div class="ex-mini ex-latgrid">
      <div class="side c1">
        <div>
          <p class="ex-lbl">{w("Meridian", "Meridiano")}</p>
          <Choice
            class="il-seg"
            label={w("Meridian", "Meridiano")}
            options={MERIDIANS.map((id) => ({ id, label: `${num(meridians[id])}° W${id === "zoo" ? " (zoo)" : ""}` }))}
            chosen={meridian}
            choose={chooseMeridian}
          />
        </div>
        <Slider id="latitude" label="Latitude" low={0} high={LAST} value={latitude} choose={chooseLatitude} shown={`${latitude}° N`} ends={["0°", `${LAST}° N`]} />
      </div>
      <div class="figs">
        <div class="ex-lat">
          <figure>
            <svg viewBox={BOX} style="width:100%;height:auto" role="img" aria-label={said.region}>
              <path class="m-reg" d={region.box} />
            </svg>
            <figcaption>{said.region}</figcaption>
          </figure>
          <figure>
            <svg viewBox={BOX} style="width:100%;height:auto" role="img" aria-label={said.cell}>
              <path class="m-cell" d={cell.cell} />
            </svg>
            <figcaption>{said.cell}</figcaption>
          </figure>
        </div>
        <p class="il-note" style="margin:4px 0 0">
          {w("Both at the same scale.", "As duas na mesma escala.")}
        </p>
      </div>
      <div class="side c2">
        <Facts class="ex-facts4 st-two">
          {[
            [w("Region", "Região"), num(`${region.width} × ${region.height} cm`)],
            [w("Cell area", "Área da célula"), num(`${example.area} cm²`)],
            [w("Reach", "Alcance"), num(`${cell.reach} mm`)],
            [w("Shape compactness", "Compacidade da forma"), num(cell.compactness)],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w("The ", "A célula de ")}
          <Term id="level13" lang={lang}>
            {w("level-13", "nível 13")}
          </Term>
          {w(
            " cell keeps 1 cm² at every latitude; its shape and its reach change. The 7-decimal region narrows with the cosine of latitude.",
            " mantém 1 cm² em qualquer latitude; mudam a forma e o alcance. A região de 7 casas estreita com o cosseno da latitude.",
          )}
        </Takeaway>
      </div>
      <div class="chartw">
        <div class="il-chart ex-chart">
          <p class="ttl">{w("Area against latitude", "Área conforme a latitude")}</p>
          <p class="sub">{said.chart}</p>
          <svg viewBox="0 0 520 230" style="width:100%;height:auto" role="img" aria-label={said.chart}>
            {["0.0", "0.5", "1.0"].map((area) => (
              <>
                <path class="grid" d={`M${s.left} ${s.y(Number(area)).toFixed(1)} H${s.right}`} />
                <text x={s.left - 8} y={(s.y(Number(area)) + 4).toFixed(1)} text-anchor="end">
                  {num(area)}
                </text>
              </>
            ))}
            <path class="axis" d={`M${s.left} ${s.bottom} H${s.right}`} />
            {[0, 20, 40, 60, 80].map((degrees) => (
              <text key={degrees} x={s.x(degrees).toFixed(1)} y={s.bottom + 18} text-anchor="middle">
                {degrees}°
              </text>
            ))}
            <text class="ax-x" x={s.right} y={s.height - 2} text-anchor="end">
              latitude, ° N
            </text>
            <text class="ax-y" x="4" y="10">
              {w("area, cm²", "área, cm²")}
            </text>
            <path d={`M${regions.map(({ area }, i) => `${s.x(i).toFixed(1)} ${s.y(area).toFixed(1)}`).join(" L")}`} fill="none" stroke="var(--series-1)" stroke-width="2.5" />
            <path d={`M${s.x(0).toFixed(1)} ${s.y(1).toFixed(1)} H${s.x(LAST).toFixed(1)}`} fill="none" stroke="var(--series-3)" stroke-width="2.5" />
            {mark(region.area, "var(--series-1)")}
            {mark(1, "var(--series-3)")}
          </svg>
          <ul class="il-legend">
            <li>
              <i style="background:var(--series-1)" />
              {w("7-decimal region", "região de 7 casas")}
            </li>
            <li>
              <i style="background:var(--series-3)" />
              {w("level-13 cell", "célula de nível 13")}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
