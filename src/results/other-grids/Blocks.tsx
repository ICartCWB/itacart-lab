/**
 * The figure of the page: each mark is a block, one polygon at the cell size of another grid. A click or a touch goes to the nearest mark of the
 * chosen grid, and the two buttons beside the block go from one to the next.
 */
import type { TargetedMouseEvent } from "preact";
import { scale, type Scale } from "../../kit/Chart";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, numberIn, Takeaway } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { area } from "./area";
import type { Block as Whole, Method as MethodNumbers, Summaries } from "./data";
import { LogAxes, Mark, Marks, Swatch, type Tick } from "./Log";
import { GRID_IDS, GRIDS, nameOf, type Grid } from "./polygons";
import { Cautions, Method, Sources } from "./Texts";

type Block = Omit<Whole, "ppm">;
type Measure = "error" | "time";

interface Props {
  lang: Lang;
  title: string;
  blocks: readonly Block[];
  summaries: Summaries;
  told: { cell: string; count: string; grid: string };
  method: MethodNumbers;
}

const AREAS: readonly Tick[] = [
  [1e-2, "100 cm²"],
  [1, "1 m²"],
  [1e2, "100 m²"],
  [1e4, "1 ha"],
  [1e6, "1 km²"],
  [1e8, "100 km²"],
  [1e10, "10⁴ km²"],
];
const TIMES: readonly Tick[] = [
  [1e-4, "0.1 ms"],
  [1e-3, "1 ms"],
  [1e-2, "10 ms"],
  [1e-1, "0.1 s"],
  [1, "1 s"],
  [10, "10 s"],
  [100, "100 s"],
  [1000, "1,000 s"],
];
const RANGE = { error: [1e-3, 1e11], time: [1e-4, 1e3] } as const;

/** The drawing beside the panel, and the one of the phone, with fewer names under it. */
const SHAPES = {
  wide: { box: { width: 520, height: 470, left: 62, right: 14, top: 24, bottom: 42 }, mark: 4.8, error: AREAS, time: TIMES },
  narrow: { box: { width: 340, height: 330, left: 56, right: 10, top: 22, bottom: 38 }, mark: 3.8, error: AREAS.filter((_, i) => i % 2 === 0), time: TIMES.filter((_, i) => i % 2 === 1) },
};
type Shape = keyof typeof SHAPES;
const scales = Object.fromEntries(
  (Object.keys(SHAPES) as Shape[]).map((shape) => [
    shape,
    { error: scale({ ...SHAPES[shape].box, x: RANGE.error, y: RANGE.error, log: "xy" }), time: scale({ ...SHAPES[shape].box, x: RANGE.time, y: RANGE.time, log: "xy" }) },
  ]),
) as Record<Shape, Record<Measure, Scale>>;

export default function Blocks({ lang, title, blocks, summaries, told, method }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const [measure, chooseMeasure] = useChoice("measure", ["error", "time"], "error");
  const [grid, chooseGrid] = useChoice("grid", GRID_IDS, "s2");
  const [id, chooseBlock] = useChoice("block", blocks.map((block) => block.id), "");
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} method={method} /> },
    { id: "cautions", name: w("Cautions", "Cuidados"), body: <Cautions lang={lang} step={method.step} same={method.same} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} method={method} /> },
  ]);

  // The blocks of the chosen grid, by its error. The first one to be read is the farthest, but for S2: the takeaway tells the one of Brazil.
  const here = blocks.filter((block) => block.grid === grid).toSorted((one, other) => value(one.error.grid) - value(other.error.grid));
  const first = here.find((block) => block.id === "brazil-s2-10") ?? here.at(-1)!;
  const block = here.find((one) => one.id === id) ?? first;
  const choose = (one: Block) => chooseBlock(one.id === first.id ? "" : one.id);

  const other = GRIDS[grid];
  const { blocks: count, polygons, time, range, sooner } = summaries[grid];
  const shown = (text: string) => num(measure === "error" ? area(text) : `${text} s`);
  const of = GRID_IDS.indexOf(grid) + 1;
  const [from, to] = block.read.replace(" (extrapolated)", "").split("-");

  const show = (view: { grid?: Grid; block?: string; measure?: Measure }) => () => {
    if (view.grid) {
      chooseGrid(view.grid);
      chooseBlock(view.block ?? "");
    }
    if (view.measure) chooseMeasure(view.measure);
  };
  const step = (by: number) => () => {
    const next = here[here.indexOf(block) + by];
    if (next) choose(next);
  };

  return (
    <section class="il-stage" aria-label={w("Exploration: the error of four grids at the same cell size", "Exploração: o erro de quatro grades no mesmo tamanho de célula")}>
      <div class="vis rs-vis">
        <div class="rs-bsegw">
          <Choice
            label={w("Measure", "Medida")}
            class="il-seg rs-mseg"
            options={[
              { id: "error", label: w("Error", "Erro") },
              { id: "time", label: w("Time", "Tempo") },
            ]}
            chosen={measure}
            choose={chooseMeasure}
          />
          <span class="rs-bsegl">{w("Against", "Contra")}</span>
          <Choice label={w("The other grid", "A outra grade")} class="il-seg rs-bseg" options={GRID_IDS.map((one) => ({ id: one, label: GRIDS[one] }))} chosen={grid} choose={(one) => show({ grid: one })()} />
        </div>
        <p class="cap">
          <b>{measure === "error" ? w("Error at the same cell size", "Erro no mesmo tamanho de célula") : w("Time at the same cell size", "Tempo no mesmo tamanho de célula")}</b> ·{" "}
          {w(`${count} blocks in ${polygons} polygons · tap a mark to read one block`, `${count} blocos em ${polygons} polígonos · toque numa marca para ler um bloco`)}
        </p>
        {(["wide", "narrow"] as const).map((shape) => (
          <Drawing
            key={shape}
            lang={lang}
            shape={shape}
            measure={measure}
            of={of}
            blocks={measure === "error" ? blocks.filter((one) => one.grid === grid) : here}
            chosen={block}
            choose={choose}
            alt={`${measure === "error" ? w("Error at the same cell size, the count against", "Erro no mesmo tamanho de célula, a contagem contra") : w("Time at the same cell size, the count against", "Tempo no mesmo tamanho de célula, a contagem contra")} ${other}, ${count} ${w("blocks", "blocos")}. ${nameOf(block.polygon)[lang]}, ${label(lang, block)}: ${other} ${shown(block[measure].grid)}, ${w("count", "contagem")} ${shown(block[measure].count)}.`}
          />
        ))}
        {measure === "time" && (
          <p class="rs-pkcap rs-tnote">
            {w(
              `Median ratio, ${other} ÷ count: ${time} (${range}); ${other} took less time in ${sooner} blocks. The time of the count is interpolated at the cell of each block, from the frozen times of one placement.`,
              `Razão mediana, ${other} ÷ contagem: ${num(time)} (${num(range)}); ${other} levou menos tempo em ${num(sooner)} blocos. O tempo da contagem é interpolado na célula de cada bloco, a partir dos tempos congelados de um posicionamento.`,
            )}
          </p>
        )}
        <StageTip lang={lang}>
          {w(
            `Each mark is a block: one polygon and one resolution of the other grid. On both axes, the root mean square of the area error over ${method.placements} placements of the polygon, in m², with the count of ITACaRT read at exactly the same cell size. Below the diagonal, the count errs less. Time: the listing of the other grid against the time of the count read at the same cell size between two of its resolutions, from the frozen times of one placement. Both axes are logarithmic.`,
            `Cada marca é um bloco: um polígono e uma resolução da outra grade. Nos dois eixos, a raiz do erro quadrático médio da área em ${method.placements} posicionamentos do polígono, em m², com a contagem do ITACaRT lida exatamente no mesmo tamanho de célula. Abaixo da diagonal, a contagem erra menos. Tempo: a listagem da outra grade diante do tempo da contagem, lido no mesmo tamanho de célula entre duas das suas resoluções, a partir dos tempos congelados de um posicionamento. Os dois eixos são logarítmicos.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div class="rs-rd" aria-live="polite">
          <div class="rs-rdh">
            <button type="button" class="rs-step" aria-label={w("Previous block", "Bloco anterior")} onClick={step(-1)}>
              ‹
            </button>
            <span class="rs-rdn">
              {nameOf(block.polygon)[lang]}
              <small>{label(lang, block)}</small>
            </span>
            <button type="button" class="rs-step" aria-label={w("Next block", "Próximo bloco")} onClick={step(1)}>
              ›
            </button>
          </div>
          <ul>
            <li>
              <span class="rs-swb">
                <span class="rs-sws">
                  <Swatch of={of} />
                </span>
              </span>
              <span class="g">
                {other}
                {measure === "error" ? w(", RMS error", ", erro RMS") : w(", listing time", ", tempo da listagem")}
              </span>
              <span class="v">{shown(block[measure].grid)}</span>
            </li>
            <li>
              <Swatch of={0} />
              <span class="g">{measure === "error" ? w("ITACaRT count, RMS error", "Contagem do ITACaRT, erro RMS") : w("ITACaRT count, time at the same cell", "Contagem do ITACaRT, tempo na mesma célula")}</span>
              <span class="v">{shown(block[measure].count)}</span>
            </li>
            <li>
              <span />
              <span class="g">{w(`Ratio, ${other} ÷ count`, `Razão, ${other} ÷ contagem`)}</span>
              <span class="v">{num(block[measure].ratio)}</span>
            </li>
            <li>
              <span />
              <span class="g">{w("Count read", "Contagem lida")}</span>
              <span class="v rs-vw">
                {w(`between res. ${from} and ${to}`, `entre as res. ${from} e ${to}`)}
                {block.read.includes("extrapolated") && w(", extrapolated", ", extrapolada")}
              </span>
            </li>
          </ul>
        </div>
        <Takeaway lang={lang}>
          {w("At the same cell size, the count errs less than ", "No mesmo tamanho de célula, a contagem erra menos que ")}
          <Claim show={show({ grid: "h3" })}>H3</Claim>
          {w(` in ${summaries.h3.less} blocks and `, ` em ${num(summaries.h3.less)} blocos e que `)}
          <Claim show={show({ grid: "s2" })}>S2</Claim>
          {w(` in ${summaries.s2.less}: in `, ` em ${num(summaries.s2.less)}: no `)}
          <Claim show={show({ grid: "s2" })}>{w("Brazil", "Brasil")}</Claim>
          {w(`, with cells of ${told.cell}, ${told.count} against ${told.grid}. Against `, `, com células de ${num(told.cell)}, ${num(told.count)} contra ${num(told.grid)}. Contra o `)}
          <Claim show={show({ grid: "rhealpix" })}>rHEALPix</Claim>
          {w(", the error is the same. The exceptions, ", ", o erro é o mesmo. As exceções, ")}
          <Claim show={show({ grid: "h3", block: "argentina-h3-6" })}>Argentina</Claim>
          {w(" and ", " e ")}
          <Claim show={show({ grid: "s2", block: "uruguay-s2-10" })}>{w("Uruguay", "Uruguai")}</Claim>
          {w(`, lie near ${method.same} S, where the sphere of H3 and S2 has the area of the ellipsoid. In `, `, ficam perto de ${num(method.same)} S, onde a esfera de H3 e S2 tem a área do elipsoide. No `)}
          <Claim show={show({ measure: "time" })}>{w("time", "tempo")}</Claim>
          {w(
            `, at the same cell size, H3 took less time than the count in ${summaries.h3.sooner} blocks, S2 in ${summaries.s2.sooner} and rHEALPix in ${summaries.rhealpix.sooner}.`,
            `, no mesmo tamanho de célula, H3 levou menos tempo que a contagem em ${num(summaries.h3.sooner)} blocos, S2 em ${num(summaries.s2.sooner)} e rHEALPix em ${num(summaries.rhealpix.sooner)}.`,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const label = (lang: Lang, { grid, level, cell }: Block) => `${GRIDS[grid]} · res. ${level} · ${words(lang)("cell", "célula")} ${numberIn(lang)(area(cell))}`;

interface DrawingProps {
  lang: Lang;
  shape: Shape;
  measure: Measure;
  of: number;
  blocks: readonly Block[];
  chosen: Block;
  choose: (block: Block) => void;
  alt: string;
}

function Drawing({ lang, shape, measure, of, blocks, chosen, choose, alt }: DrawingProps) {
  const w = words(lang);
  const num = numberIn(lang);
  const { mark, ...names } = SHAPES[shape];
  const s = scales[shape][measure];
  const at = ({ [measure]: { grid, count } }: Block) => [s.x(value(grid)), s.y(value(count))] as const;
  const inWords = ([value, text]: Tick): Tick => [value, num(text)];
  const [low, high] = RANGE[measure];
  const other = GRIDS[chosen.grid];
  const click = (event: TargetedMouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const [x, y] = [((event.clientX - left) / width) * s.width, ((event.clientY - top) / height) * s.height];
    if (x < s.left - 8 || x > s.right + 8 || y < s.top - 8 || y > s.bottom + 8) return;
    const far = (block: Block) => Math.hypot(at(block)[0] - x, at(block)[1] - y);
    choose(blocks.reduce((one, next) => (far(next) < far(one) ? next : one)));
  };
  return (
    <div class={`rs-chwrap only-${shape}`} onClick={click}>
      <svg class="rs-ch rs-sc rs-sq" viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={alt}>
        <LogAxes
          scale={s}
          x={names[measure].map(inWords)}
          y={(measure === "error" ? AREAS : TIMES).map(inWords)}
          xName={measure === "error" ? w(`RMS error of ${other}`, `erro RMS de ${other}`) : w(`listing time of ${other}`, `tempo da listagem de ${other}`)}
          yName={measure === "error" ? w("RMS error of the count", "erro RMS da contagem") : w("time of the count at the same cell", "tempo da contagem na mesma célula")}
        />
        <line class="rs-eq" x1={s.x(low).toFixed(1)} y1={s.y(low).toFixed(1)} x2={s.x(high).toFixed(1)} y2={s.y(high).toFixed(1)} />
        <text class="rs-eqt" x={s.right - 4} y={s.bottom - 8} text-anchor="end">
          {measure === "error" ? w("below the line, the count errs less", "abaixo da linha, a contagem erra menos") : w("below the line, the count took less time", "abaixo da linha, contagem em menos tempo")}
        </text>
        <g>
          <Marks of={of}>
            {blocks.map((block) => (
              <Mark key={block.id} of={of} x={at(block)[0]} y={at(block)[1]} size={mark} />
            ))}
          </Marks>
        </g>
        <circle class="rs-ring" cx={at(chosen)[0].toFixed(1)} cy={at(chosen)[1].toFixed(1)} r={mark + 4} />
      </svg>
    </div>
  );
}
