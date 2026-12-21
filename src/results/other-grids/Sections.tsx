/** What the sections of “More to explore” show: each one has a choice, and what changes with it. */
import { scale } from "../../kit/Chart";
import { Bars, Choice, Facts, numberIn, Table } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { powers, value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { area } from "./area";
import type { Exact as ExactNumbers, Faced, Mark as CostMark, Relation, Summaries, Tests } from "./data";
import { LogAxes, Mark, Marks, type Tick } from "./Log";
import { chip, CLASSES, CLASS_IDS, GRIDS, nameOf, type Class } from "./polygons";

const minus = (text: string) => text.replace("-", "−");

// ---------------------------------------------------------------- the count is the area

/** The length of a difference on a scale from 1 cm² to 1 ha, where each step multiplies. */
const onScale = (squareMeters: string) => (100 * (Math.log10(Math.abs(value(squareMeters))) + 4)) / 8;

export function Exact({ lang, polygons }: { lang: Lang; polygons: readonly ExactNumbers[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("polygon", polygons.map(({ polygon }) => polygon), polygons[0]!.polygon);
  const { geodesic, registered, centers, difference, bound } = polygons.find(({ polygon }) => polygon === id)!;
  return (
    <>
      <Choice label={w("Polygon", "Polígono")} look="chips" options={polygons.map(({ polygon }) => ({ id: polygon, label: nameOf(polygon)[lang] }))} chosen={id} choose={choose} />
      <p class="rs-pkcap">
        {w("The count at resolution 13, ", "A contagem na resolução 13, ")}
        {nameOf(id)[lang]}
      </p>
      <div class="rs-cov">
        <Bars
          longest={100}
          bars={[
            { label: w("Against the geodesic area of the polygon", "Contra a área geodésica do polígono"), shown: num(area(geodesic)), length: onScale(geodesic), color: "mute" },
            { label: w("Against the registered polygon", "Contra o polígono registrado"), shown: num(area(registered)), length: onScale(registered), color: "c3" },
            { label: w("Against Pick's theorem", "Contra o teorema de Pick"), shown: w("0 cells", "0 células"), length: 0, color: "c3" },
          ]}
        />
      </div>
      <p class="rs-pkcap" style="margin:2px 0 8px">
        {w("Difference in area, on a log scale from 1 cm² to 1 ha.", "Diferença de área, em escala logarítmica de 1 cm² a 1 ha.")}
      </p>
      <Facts>
        {[
          [w("Centers on the outline", "Centros sobre o contorno"), num(centers)],
          [w("Count − registered polygon", "Contagem − polígono registrado"), `${num(minus(difference))} cm²`],
          [w("Pick bound", "Limite de Pick"), `${num(bound)} cm², B/2 + χ`],
        ]}
      </Facts>
    </>
  );
}

// ---------------------------------------------------------------- the paired tests

export function PairedTests({ lang, tests, summaries }: { lang: Lang; tests: Tests; summaries: Pick<Summaries, "h3" | "s2"> }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("tests", ["h3", "s2"], "h3");
  const { lessPolygons, count, rms, pPolygons, classes } = tests.find(({ grid }) => grid === id)!;
  const { less, ratio, p } = summaries[id];
  const other = GRIDS[id];
  const and = w("and", "e");
  return (
    <>
      <Choice label={w("Other grid", "Outra grade")} options={(["h3", "s2"] as const).map((grid) => ({ id: grid, label: w(`Against ${GRIDS[grid]}`, `Contra ${GRIDS[grid]}`) }))} chosen={id} choose={choose} />
      <Facts>
        {[
          [w("Count errs less", "A contagem erra menos"), w(`${less} blocks, ${lessPolygons} polygons`, `${num(less)} blocos, ${num(lessPolygons)} polígonos`)],
          [w(`Median ratio, ${other} ÷ count`, `Razão mediana, ${other} ÷ contagem`), num(ratio)],
          [w(`Median RMS, count and ${other}`, `RMS mediano, contagem e ${other}`), `${num(count)} ${and} ${num(rms)} ppm`],
          [w("Wilcoxon signed-rank", "Wilcoxon, postos sinalizados"), `p = ${num(powers(p))}, ${w("blocks", "blocos")}; ${num(powers(pPolygons))}, ${w("polygons", "polígonos")}`],
        ]}
      </Facts>
      <Table
        head={[w("Class", "Classe"), w("Blocks", "Blocos"), w("Count errs less", "A contagem erra menos"), w("Count, median RMS (ppm)", "Contagem, RMS mediano (ppm)"), w(`${other}, median RMS (ppm)`, `${other}, RMS mediano (ppm)`)]}
        rows={classes.map((row) => [CLASSES[row.id][lang], row.blocks, num(row.less), num(row.count), num(row.grid)])}
      />
    </>
  );
}

// ---------------------------------------------------------------- the error and the size of the cell

const ORDER = ["itacart", "rhealpix", "s2", "h3"] as const;

export function Slopes({ lang, relation }: { lang: Lang; relation: Relation }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("slope", ORDER, "itacart");
  const { count, grids } = relation;
  const text = {
    itacart: w(
      `ITACaRT: ${count.median} in the median of ${count.polygons} polygons, ${count.range} in the ${count.countries} countries and islands; lower in the lots, where the count reaches the floor of the registered polygon.`,
      `ITACaRT: ${num(count.median)} na mediana de ${count.polygons} polígonos, ${num(count.range)} nos ${count.countries} países e ilhas; menor nos lotes, onde a contagem chega ao piso do polígono registrado.`,
    ),
    rhealpix: w(`rHEALPix: ${grids.rhealpix.median}, in the ${grids.rhealpix.polygons} polygons with two resolutions.`, `rHEALPix: ${num(grids.rhealpix.median)}, nos ${grids.rhealpix.polygons} polígonos com duas resoluções.`),
    s2: w(`S2: ${grids.s2.median}, in ${grids.s2.polygons} polygons: the error barely changes with the cell.`, `S2: ${num(grids.s2.median)}, em ${grids.s2.polygons} polígonos: o erro quase não muda com a célula.`),
    h3: w(`H3: ${minus(grids.h3.median)}, in ${grids.h3.polygons} polygon.`, `H3: ${num(minus(grids.h3.median))}, em ${grids.h3.polygons} polígono.`),
  };
  return (
    <>
      <Choice label={w("Grid", "Grade")} options={ORDER.map((one) => ({ id: one, label: one === "itacart" ? "ITACaRT" : GRIDS[one] }))} chosen={id} choose={choose} />
      <Strip lang={lang} relation={relation} chosen={id} />
      <Strip lang={lang} relation={relation} chosen={id} narrow />
      <p class="rs-pkcap" style="margin:4px 0 0">
        {text[id]}
      </p>
    </>
  );
}

const [ROW, TOP] = [26, 8];

/** The exponent of the error on the area of the cell: a mark for each polygon of the count, and the median and the range of each other grid. */
function Strip({ lang, relation, chosen, narrow = false }: { lang: Lang; relation: Relation; chosen: (typeof ORDER)[number]; narrow?: boolean }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [width, names, medians] = narrow ? [340, 112, 46] : [560, 170, 56];
  const x = (slope: number) => names + ((slope + 0.2) / 1.3) * (width - names - medians);
  const px = (slope: number) => x(slope).toFixed(1);
  const grid = (id: "rhealpix" | "s2" | "h3", of: number) => ({ id, of, name: GRIDS[id], ...relation.grids[id] });
  const rows = [
    { id: "itacart", of: 0, name: narrow ? w("ITACaRT, countries", "ITACaRT, países") : w("ITACaRT, countries and islands", "ITACaRT, países e ilhas"), slopes: relation.countries },
    { id: "itacart", of: 0, name: w("ITACaRT, lots", "ITACaRT, lotes"), slopes: relation.lots },
    grid("rhealpix", 3),
    grid("s2", 2),
    grid("h3", 1),
  ];
  const bottom = TOP + ROW * rows.length;
  const middle = (i: number) => TOP + ROW * i + ROW / 2;
  return (
    <svg class={`rs-ch rs-strip only-${narrow ? "narrow" : "wide"}`} viewBox={`0 0 ${width} ${bottom + 42}`} role="img" aria-label={w("Exponent of the error on the area of the cell, per grid.", "Expoente do erro em função da área da célula, por grade.")}>
      <g class="grid">
        {[0, 0.5, 1].map((slope) => (
          <line key={slope} x1={px(slope)} x2={px(slope)} y1={TOP} y2={bottom} />
        ))}
      </g>
      <line class="rs-eq" x1={px(0.75)} x2={px(0.75)} y1={TOP - 4} y2={bottom} />
      {rows.map((row, i) => (
        <g key={row.name} class={`rr${row.id === chosen ? "" : " dimr"}`}>
          <text x="0" y={(middle(i) + 4).toFixed(1)} text-anchor="start">
            {row.name}
          </text>
          {"slopes" in row ? (
            <Marks of={0}>
              {row.slopes.map((slope, k) => (
                <Mark key={k} of={0} x={x(slope)} y={middle(i)} size={3.2} />
              ))}
            </Marks>
          ) : (
            <>
              <line class={`ln s${row.of + 1} rng`} x1={px(row.low)} x2={px(row.high)} y1={middle(i).toFixed(1)} y2={middle(i).toFixed(1)} />
              <Marks of={row.of}>
                <Mark of={row.of} x={x(Number(row.median))} y={middle(i)} size={4.2} />
              </Marks>
              <text x={width} y={(middle(i) + 4).toFixed(1)} text-anchor="end" class="v">
                {num(minus(row.median))}
              </text>
            </>
          )}
        </g>
      ))}
      <g class="axis">
        <line x1={names} x2={width - medians} y1={bottom} y2={bottom} />
      </g>
      {(
        [
          [0, "0"],
          [0.5, "0.5"],
          [0.75, "3/4"],
          [1, "1"],
        ] as const
      ).map(([slope, name]) => (
        <text key={name} x={px(slope)} y={bottom + 15} text-anchor="middle">
          {num(name)}
        </text>
      ))}
      <text x={((names + width - medians) / 2).toFixed(1)} y={bottom + 32} text-anchor="middle">
        {w("exponent of the error on the area of the cell", "expoente do erro na área da célula")}
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------- face to face with rHEALPix

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";

export function FaceToFace({ lang, classes }: { lang: Lang; classes: Faced }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("faced", CLASS_IDS, "large-countries");
  const { rows, less, count, grid } = classes.find((one) => one.id === id)!;
  // The scale is the same in the five classes.
  const all = classes.flatMap((one) => one.rows.flatMap((row) => [value(row.count), value(row.grid)]));
  const [low, high] = [Math.floor(Math.log10(Math.min(...all))), Math.ceil(Math.log10(Math.max(...all)))];
  const ticks = Array.from({ length: high - low + 1 }, (_, i) => low + i);
  const widths = [
    ["wide", 330],
    ["narrow", 168],
  ] as const;
  const at = (width: number, ppm: number) => 8 + ((Math.log10(ppm) - low) / (high - low)) * (width - 16);
  const px = (place: number) => place.toFixed(1);
  return (
    <>
      <Choice label={w("Class of polygon", "Classe de polígono")} look="chips" options={CLASS_IDS.map((one) => ({ id: one, label: chip(one)[lang] }))} chosen={id} choose={choose} />
      <ul class="rs-dots">
        <li class="h">
          <span class="lb">{w("RMS error over the placements, ppm", "Erro RMS nos posicionamentos, ppm")}</span>
          {widths.map(([shape, width]) => (
            <svg key={shape} class={`rs-ch rs-dot only-${shape}`} viewBox={`0 0 ${width} 16`} width={width} height="16" aria-hidden="true">
              {ticks.map((tick, i) => (
                <text key={tick} x={px(at(width, 10 ** tick))} y="12" text-anchor={i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle"}>
                  {tick < 2 ? 10 ** tick : `10${RAISED[tick]}`}
                </text>
              ))}
            </svg>
          ))}
        </li>
        {rows.map((row) => {
          const name = `${nameOf(row.polygon)[lang]}, res. ${row.level}`;
          return (
            <li key={row.id} aria-label={`${name}: ${w("count", "contagem")} ${num(row.count)} ppm, rHEALPix ${num(row.grid)} ppm`}>
              <span class="lb">{name}</span>
              {widths.map(([shape, width]) => {
                const [ours, theirs] = [at(width, value(row.count)), at(width, value(row.grid))];
                return (
                  <svg key={shape} class={`rs-ch rs-dot only-${shape}`} viewBox={`0 0 ${width} 20`} width={width} height="20" aria-hidden="true">
                    <g class="grid">
                      {ticks.map((tick) => (
                        <line key={tick} x1={px(at(width, 10 ** tick))} x2={px(at(width, 10 ** tick))} y1="0" y2="20" />
                      ))}
                    </g>
                    <line class="ln mute" x1={px(Math.min(ours, theirs))} x2={px(Math.max(ours, theirs))} y1="10" y2="10" />
                    <Marks of={3}>
                      <Mark of={3} x={theirs} y={10} size={4.2} />
                    </Marks>
                    <Marks of={0}>
                      <Mark of={0} x={ours} y={10} size={4.2} />
                    </Marks>
                  </svg>
                );
              })}
            </li>
          );
        })}
      </ul>
      <Facts>
        {[
          [w("Count errs less", "A contagem erra menos"), num(`${less} ${w("blocks", "blocos")}`)],
          [w("Median RMS, count and rHEALPix", "RMS mediano, contagem e rHEALPix"), `${num(count)} ${w("and", "e")} ${num(grid)} ppm`],
        ]}
      </Facts>
    </>
  );
}

// ---------------------------------------------------------------- the cost

const ERRORS: readonly Tick[] = [
  [1e-4, "10⁻⁴"],
  [1e-2, "10⁻²"],
  [1, "1"],
  [1e2, "10²"],
  [1e4, "10⁴"],
  [1e6, "10⁶"],
];
const SECONDS: readonly Tick[] = [
  [1e-3, "1 ms"],
  [1e-2, "10 ms"],
  [1e-1, "0.1 s"],
  [1, "1 s"],
  [10, "10 s"],
  [100, "100 s"],
  [1000, "1,000 s"],
];
const range = { x: [1e-4, 1e3], y: [1e-4, 1e7], log: "xy" } as const;
const costs = {
  wide: { scale: scale({ width: 560, height: 300, left: 48, right: 12, top: 24, bottom: 38, ...range }), size: 3.2, seconds: SECONDS },
  narrow: { scale: scale({ width: 340, height: 250, left: 42, right: 8, top: 22, bottom: 34, ...range }), size: 2.7, seconds: SECONDS.filter((_, i) => i % 2 === 0) },
};

export function Cost({ lang, marks }: { lang: Lang; marks: Record<Class, readonly CostMark[]> }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("cost", CLASS_IDS, "large-countries");
  const inWords = ([at, text]: Tick): Tick => [at, num(text)];
  // The counts without a pair go behind, and the count goes over the other grids.
  const groups = new Map<string, CostMark[]>();
  for (const mark of marks[id]) {
    const key = `${mark[0]}|${mark[3]}|${mark[4]}`;
    groups.set(key, [...(groups.get(key) ?? []), mark]);
  }
  const ordered = [...groups.values()].toSorted((one, other) => Number(one[0]![4]) - Number(other[0]![4]) || other[0]![0] - one[0]![0]);
  const alt = w(
    `Area error against time, every covering and count of the class ${CLASSES[id].en}, four grids; the counts with a pair drawn full.`,
    `Erro de área contra tempo, todas as coberturas e contagens da classe ${CLASSES[id].pt}, quatro grades; as contagens com par são desenhadas cheias.`,
  );
  return (
    <>
      <Choice label={w("Class of polygon", "Classe de polígono")} look="chips" options={CLASS_IDS.map((one) => ({ id: one, label: chip(one)[lang] }))} chosen={id} choose={choose} />
      {(["wide", "narrow"] as const).map((shape) => {
        const { scale: s, size, seconds } = costs[shape];
        return (
          <svg key={shape} class={`rs-ch rs-sc only-${shape}`} viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={alt}>
            <LogAxes scale={s} x={seconds.map(inWords)} y={ERRORS} xName={w("time per covering or count", "tempo por cobertura ou contagem")} yName={w("area error (ppm)", "erro de área (ppm)")} />
            {ordered.map((group) => {
              const [of, , , floor, paired] = group[0]!;
              return (
                <Marks key={`${of}${floor}${paired}`} of={of} look={`${floor ? " hol" : ""}${paired ? "" : " lite"}`}>
                  {group.map(([, time, error], i) => (
                    <Mark key={i} of={of} x={s.x(time)} y={s.y(error)} size={size * (paired ? 1 : 0.8)} />
                  ))}
                </Marks>
              );
            })}
          </svg>
        );
      })}
    </>
  );
}
