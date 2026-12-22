/** The borders: the triangle of the prime meridian, the trapezoids of the antimeridian, and the two areas in which an eastern quadrant goes on. */
import example from "../../generated/example/grid-borders.json";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY } from "../../site/text";

const CELLS = ["meridian", "north", "equator"] as const;
type Cell = (typeof CELLS)[number];
type Zone = (typeof example.zones)["fiji"];

export default function Borders({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice<Cell>("border", CELLS, "meridian");
  const { meridian, north, equator } = example;
  const cell = example[chosen];
  const names = { meridian: w("Prime meridian", "Meridiano de Greenwich"), north: num(`${north.latitude} N`), equator: num(`${equator.latitude} N`) };
  const shapes: Record<string, string> = { triangle: w("triangle", "triângulo"), trapezoid: w("trapezoid", "trapézio") };
  const area = (one: Cell) => (
    <>
      {num(example[one].area)}&nbsp;<i>l</i>²
    </>
  );
  const extended = w("extended", "estendida");
  const antimeridian = w("180° meridian", "meridiano de 180°");
  const alt = (letter: string, { latitude, area: size }: { latitude: string; area: string }, corner: string) =>
    w(
      `(${letter}) At ${latitude.replace("°", " degrees")} north the ${corner} vertex of the parallelogram would cross the 180 degree meridian, so the east side follows the meridian: a trapezoid of ${size} l squared.`,
      `(${letter}) A ${num(latitude).replace("°", " graus")} norte, o vértice ${corner} do paralelogramo cruzaria o meridiano de 180 graus, e por isso o lado leste segue o meridiano: um trapézio de ${num(size)} l ao quadrado.`,
    );
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={w("Cell", "Célula")} options={CELLS.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
      <div class="pz-sch2 three">
        <figure class="pz-panel" data-on={chosen === "meridian" ? "" : undefined}>
          <svg
            class="pz-sch"
            viewBox="0 0 320 210"
            role="img"
            aria-label={w(
              "(a) At the prime meridian the level-1 cell is an isosceles triangle of base 2l and height l, set between the mirrored NW and NE parallelograms; its origin is the midpoint of the base.",
              "(a) No meridiano de Greenwich, a célula de nível 1 é um triângulo isósceles de base 2l e altura l, entre os paralelogramos espelhados NW e NE; a sua origem é o ponto médio da base.",
            )}
          >
            <polygon class="nb" points="100 150 160 90 100 90 40 150" />
            <polygon class="nb" points="220 150 280 150 220 90 160 90" />
            <polygon class="cl" points="100 150 220 150 160 90" />
            <path class="mer" d="M160 38 V164" />
            <path class="dim" d="M100 168 H220 M100 163 V173 M160 163 V173 M220 163 V173" />
            <circle class="dot" cx="160" cy="150" r="4" />
            <text class="tx" x="160" y="28" text-anchor="middle">
              {w("prime meridian", "meridiano de Greenwich")}
            </text>
            <text class="tx b" x="110" y="80" text-anchor="middle">
              NW
            </text>
            <text class="tx b" x="210" y="80" text-anchor="middle">
              NE
            </text>
            <text class="tm" x="130" y="186" text-anchor="middle">
              l
            </text>
            <text class="tm" x="190" y="186" text-anchor="middle">
              l
            </text>
            <text class="tm" x="168" y="126">
              l
            </text>
          </svg>
          <figcaption>
            <b>(a)</b>{" "}
            {w(
              <>
                At the prime meridian the cell is a triangle of base 2<i>l</i> and height <i>l</i>, so its area is still <i>l</i>²; the dot, the midpoint of the base, is its origin.
              </>,
              <>
                No meridiano de Greenwich a célula é um triângulo de base 2<i>l</i> e altura <i>l</i>, e a sua área continua <i>l</i>²; o ponto, no meio da base, é a sua origem.
              </>,
            )}
          </figcaption>
        </figure>
        <figure class="pz-panel" data-on={chosen === "north" ? "" : undefined}>
          <svg class="pz-sch" viewBox="0 0 320 210" role="img" aria-label={alt("b", north, w("top-right", "superior direito"))}>
            <Cut drawing={north} />
            <text class="tx" x="36" y="44">
              {antimeridian}
            </text>
            <text class="tm o" x="216.3" y="168" text-anchor="middle">
              {extended}
            </text>
            <text class="tm" x="100" y="72" text-anchor="middle">
              {w("cut", "corte")}
            </text>
          </svg>
          <figcaption>
            <b>(b)</b>{" "}
            {w(
              <>
                {names.north}: the top-right vertex would cross the 180° meridian, so the east side follows it; the lower base is extended. Area {area("north")}.
              </>,
              <>
                {names.north}: o vértice superior direito cruzaria o meridiano de 180°, e por isso o lado leste o segue; a base inferior é estendida. Área de {area("north")}.
              </>,
            )}
          </figcaption>
        </figure>
        <figure class="pz-panel" data-on={chosen === "equator" ? "" : undefined}>
          <svg class="pz-sch" viewBox="0 0 320 210" role="img" aria-label={alt("c", equator, w("lower-right", "inferior direito"))}>
            <Cut drawing={equator} />
            <text class="tx" x="228" y="28" text-anchor="end">
              {antimeridian}
            </text>
            <text class="tm o" x="200.5" y="52" text-anchor="middle">
              {extended}
            </text>
          </svg>
          <figcaption>
            <b>(c)</b>{" "}
            {w(
              <>
                {names.equator}: here the lower-right vertex crosses, and the upper base is extended. Area {area("equator")}.
              </>,
              <>
                {names.equator}: aqui é o vértice inferior direito que cruza, e a base superior é estendida. Área de {area("equator")}.
              </>,
            )}
          </figcaption>
        </figure>
      </div>
      <Facts class="st-two">
        {[
          [w("Cell", "Célula"), <code>{cell.id}</code>],
          [w("Shape", "Forma"), shapes[cell.shape]],
          [w("Area", "Área"), num(cell.square)],
          [w("Equal area", "Área igual"), cell.equal ? w("yes", "sim") : w("no", "não")],
        ]}
      </Facts>
      <p class="il-note" style="margin:6px 0 0">
        {w("Dashed: the parallelogram before the cut. Drawn on the projection plane with", "Tracejado: o paralelogramo antes do corte. Desenhado no plano da projeção com a")} itacart {LIBRARY.version}{" "}
        {w("from the level-1 cells", "a partir das células de nível 1")} (<i>l</i> = 10 km) <code>{meridian.id}</code>, <code>{north.id}</code> {w("and", "e")} <code>{equator.id}</code>;{" "}
        {w("after Silva, Dietzsch and Shiguemori (2025), Figs. 4 and 6, CC BY 4.0.", "conforme Silva, Dietzsch e Shiguemori (2025), Figs. 4 e 6, CC BY 4.0.")}
      </p>
      <figure class="il-figure" style="margin:0">
        <div class="pz-paper" style="--cols:2">
          <figure>
            <Extension
              zone={example.zones.chukotka}
              name={w("extended NE", "NE estendido")}
              names={[[88, 262, w("Russia", "Rússia")], [212, 144, w("Wrangel Island", "Ilha de Wrangel")]]}
              alt={w("Map of the eastern Russian mainland and Wrangel Island with the extended NE area up to 169.5 degrees west.", "Mapa do leste da Rússia continental e da ilha de Wrangel, com a área NE estendida até 169,5 graus oeste.")}
              lang={lang}
            />
            <figcaption>
              (a) {w("Chukotka and Wrangel Island: the NE quadrant extended to", "Tchukotka e ilha de Wrangel: o quadrante NE estendido até")} {num(example.zones.chukotka.limit)}, {num(example.zones.chukotka.from)} {w("to", "a")}{" "}
              {num(example.zones.chukotka.to)}.
            </figcaption>
          </figure>
          <figure>
            <Extension
              zone={example.zones.fiji}
              name={w("extended SE", "SE estendido")}
              names={[[118, 262, "Fiji"]]}
              alt={w("Map of the Fiji Islands with the extended SE area up to 178 degrees west.", "Mapa das ilhas Fiji, com a área SE estendida até 178 graus oeste.")}
              lang={lang}
            />
            <figcaption>
              (b) Fiji: {w("the SE quadrant extended to", "o quadrante SE estendido até")} {num(example.zones.fiji.limit)}, {num(example.zones.fiji.from)} {w("to", "a")} {num(example.zones.fiji.to)}.
            </figcaption>
          </figure>
        </div>
        <figcaption class="il-note" style="margin-top:6px">
          <b>{w("Extension areas at the antimeridian.", "Áreas de extensão no antimeridiano.")}</b>{" "}
          {w("After Silva, Dietzsch and Shiguemori (2025), Fig. 5, CC BY 4.0; limits from the library, land from Natural Earth (public domain).", "Conforme Silva, Dietzsch e Shiguemori (2025), Fig. 5, CC BY 4.0; limites da biblioteca, terras do Natural Earth (domínio público).")}
        </figcaption>
      </figure>
      <p style="margin:0">
        {w(
          "Along the prime meridian, cells are triangles that straddle it, with the area of a parallelogram. At the antimeridian, a cell whose eastern vertex would cross the border becomes a trapezoid, not equal in area, and two eastern areas are extended so that land is not split. The polar caps form a row of their own.",
          "Ao longo do meridiano de Greenwich, as células são triângulos que ficam sobre ele, com a área de um paralelogramo. No antimeridiano, uma célula cujo vértice leste cruzaria a borda vira um trapézio, que não tem área igual, e duas áreas a leste são estendidas para que a terra não seja dividida. As calotas polares formam uma linha à parte.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            Equal area holds everywhere, <Claim show={() => choose("meridian")}>the triangles</Claim> included, except <Claim show={() => choose("equator")}>the antimeridian trapezoids</Claim> and the polar caps; a property is registered only on equal-area cells.
          </>,
          <>
            A área é igual em toda parte, inclusive <Claim show={() => choose("meridian")}>nos triângulos</Claim>, menos <Claim show={() => choose("equator")}>nos trapézios do antimeridiano</Claim> e nas calotas polares; uma propriedade só é registrada em células
            de área igual.
          </>,
        )}
      </Takeaway>
    </>
  );
}

const Cut = ({ drawing }: { drawing: { cell: string; whole: string; border: string; longer: string } }) => (
  <>
    <path class="nom" d={drawing.whole} />
    <path class="cl" d={drawing.cell} />
    <path class="ext" d={drawing.longer} />
    <path class="bd" d={drawing.border} />
  </>
);

function Extension({ zone, name, names, alt, lang }: { zone: Zone; name: string; names: readonly (readonly [number, number, string])[]; alt: string; lang: Lang }) {
  const { height, quadrant, x: [border, limit], y: [top, bottom] } = zone as Zone & { x: [number, number]; y: [number, number] };
  const middle = (border + limit) / 2;
  const north = quadrant[0] === "N";
  const num = numberIn(lang);
  return (
    <svg class="pz-atlas" viewBox={`0 ${north ? 0 : 110} 640 ${north ? height : 469}`} role="img" aria-label={alt}>
      <path class="land" d={zone.land} />
      <path class="zone" d={zone.area} />
      <path class="edge" d={zone.line} />
      <text class="big" x={middle} y={(top + bottom) / 2 + (north ? -30 : 0)} text-anchor="middle">
        {north ? name : name.split(" ").map((word, i) => (
          <tspan key={word} x={middle} dy={i ? 24 : 0}>
            {word}
          </tspan>
        ))}
      </text>
      {names.map(([x, y, text]) => (
        <text key={text} class="name" x={x} y={y} text-anchor="middle">
          {text}
        </text>
      ))}
      <text x={border + 8} y={north ? 24 : 134}>
        180°
      </text>
      <text x={middle} y={top - 9} text-anchor={north ? "middle" : "start"}>
        {num(north ? zone.to : zone.from)}
      </text>
      <text x={middle} y={bottom + 24} text-anchor={north ? "middle" : "start"}>
        {num(north ? zone.from : zone.to)}
      </text>
      <text x={limit + 9} y={(top + bottom) / 2 + 6}>
        {num(zone.limit)}
      </text>
      <text class="quad" x={border - 14} y={north ? height - 18 : 176} text-anchor="end">
        {quadrant}
      </text>
      <text class="quad" x={border + 14} y={north ? height - 18 : 176}>
        {`${quadrant[0]}W`}
      </text>
    </svg>
  );
}
