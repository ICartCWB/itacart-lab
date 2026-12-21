/** The figure of the page: synthetic contours made to change one thing at a time, and the bytes that each one takes. */
import { Axes, Chart, Dots, Line, scale, Spots, type Point, type Scale, type Spot } from "../../kit/Chart";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Contour, Designs as Numbers, Longitude, Position } from "./data";

interface Props {
  lang: Lang;
  title: string;
  numbers: Numbers;
}

const DESIGNS = ["vertices", "scale", "spacing", "position"] as const;
type Design = (typeof DESIGNS)[number];
const LONGITUDES = ["1", "47", "100", "160"] as const;
const LINE: Record<Longitude, string> = { "1": "s1", "47": "s2", "100": "s3", "160": "s4" };

const box = { width: 540, height: 300, left: 56 };
const scales: Record<Design, Scale> = {
  vertices: scale({ ...box, x: [6, 5500], y: [40, 20000], log: "xy" }),
  scale: scale({ ...box, x: [0.07, 400], y: [600, 1650], log: "x" }),
  spacing: scale({ ...box, x: [-0.1, 2.5], y: [950, 1180] }),
  position: scale({ ...box, x: [-3, 85], y: [1110, 1160], right: 54 }),
};
/** Where a contour goes in the drawing of its design. */
const across: Record<Exclude<Design, "position">, (contour: Contour) => number> = {
  vertices: ({ vertices }) => value(vertices),
  scale: ({ perimeter }) => value(perimeter),
  spacing: ({ spread }) => value(spread),
};
const degrees = (latitude: string) => Number(latitude.replace("-", "."));
const place = ({ longitude, latitude }: Position) => `${longitude}w-${latitude}s`;

export default function Designs({ lang, title, numbers }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const [design, chooseDesign] = useChoice("design", DESIGNS, "vertices");
  const points = [...numbers.vertices, ...numbers.scale, ...numbers.spacing].map(({ id }) => id).concat(numbers.positions.map(place));
  const [point, choosePoint] = useChoice("point", points, "");
  const [longitude, chooseLongitude] = useChoice("longitude", LONGITUDES, "160");
  const [fit, chooseFit] = useChoice("fit", ["vertices", "spacing"], "spacing");
  const [measured, chooseMeasured] = useChoice("measured", ["grid", "ground"], "grid");
  const deeper = useDeeper([
    { id: "formula", name: w("Formula", "Fórmula"), body: <Formula lang={lang} law={numbers.law} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} manifests={numbers.manifests} /> },
  ]);
  /** A design shows the point that was chosen in it, or its first one. The words of the takeaway go to the first one. */
  const goTo = (other: Design) => {
    choosePoint("");
    chooseDesign(other);
  };

  const names: Record<Design, readonly [string, string]> = {
    vertices: [w("Vertices", "Vértices"), w("N from 8 to 4,096, same 10 km contour", "N de 8 a 4.096, o mesmo contorno de 10 km")],
    scale: [w("Scale", "Escala"), w("256 vertices, perimeter 100 m to 300 km", "256 vértices, perímetro de 100 m a 300 km")],
    spacing: [w("Irregular spacing", "Espaçamento irregular"), w("256 vertices, 10 km, lognormal spacing", "256 vértices, 10 km, espaçamento lognormal")],
    position: [w("Latitude and longitude", "Latitude e longitude"), w("the same contour, 256 vertices, 10 km, at 4 longitudes × 7 latitudes", "o mesmo contorno, 256 vértices, 10 km, em 4 longitudes × 7 latitudes")],
  };
  const [name, about] = names[design];
  const effect = effects(lang, numbers)[design];
  const { error, within, high } = numbers.prediction[measured];

  return (
    <section class="il-stage" aria-label={w("Exploration: bytes against controlled designs", "Exploração: bytes contra desenhos controlados")}>
      <div class="vis rs-vis">
        <p class="cap">
          <b>{name}</b> · {about}
        </p>
        {design === "position" ? (
          <Positions
            lang={lang}
            about={about}
            positions={numbers.positions}
            longitude={longitude}
            chooseLongitude={chooseLongitude}
            point={point}
            choose={(position) => {
              chooseLongitude(position.longitude);
              choosePoint(place(position));
            }}
          />
        ) : (
          <Contours key={design} lang={lang} about={about} design={design} contours={numbers[design]} point={point} choose={choosePoint} />
        )}
        <StageTip lang={lang}>
          {w(
            "Controlled synthetic designs, each changing one thing: the number of vertices, the size of the shape, the spread of the spacing or the latitude. Solid: bytes of the GeometryBlob; dashed: the bytes the formula predicts before encoding. Tap a point for its values; where points sit on one another, tap again for the next.",
            "Desenhos sintéticos controlados, cada um mudando uma coisa: o número de vértices, o tamanho da forma, a dispersão do espaçamento ou a latitude. Linha cheia: bytes do GeometryBlob; tracejada: os bytes que a fórmula prevê antes de codificar. Toque num ponto para ver os valores; onde há pontos sobrepostos, toque de novo para ver o próximo.",
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            <span>{w("Change one thing", "Mude uma coisa")}</span>
          </p>
          <Choice label={w("Design", "Desenho")} look="chips" options={DESIGNS.map((id) => ({ id, label: names[id][0] }))} chosen={design} choose={chooseDesign} />
        </div>
        <Facts class="rs-eff">{effect.facts}</Facts>
        <p class="il-note" style="margin:-6px 0 0">
          {effect.text}
        </p>
        <div class="rs-sub2">
          <p class="ex-lbl">
            <span>{w(`A fit on the ${numbers.polygons} real polygons, with`, `Um ajuste nos ${numbers.polygons} polígonos reais, com`)}</span>
          </p>
          <Choice
            label={w("Fit with", "Ajuste com")}
            options={[
              { id: "vertices", label: w("vertices only", "só vértices") },
              { id: "spacing", label: w("vertices and spacing", "vértices e espaçamento") },
            ]}
            chosen={fit}
            choose={chooseFit}
          />
          <Facts>{[[w("Mean error", "Erro médio"), num(numbers.fit[fit])]]}</Facts>
        </div>
        <div class="rs-sub2 rs-pred">
          <p class="ex-lbl">
            <span>{w("Predicted before encoding · spacing measured", "Previsto antes de codificar · espaçamento medido")}</span>
          </p>
          <Choice
            label={w("Spacing", "Espaçamento")}
            class="il-seg"
            options={[
              { id: "grid", label: w("on the grid", "na grade") },
              { id: "ground", label: w("on the ground", "no terreno") },
            ]}
            chosen={measured}
            choose={chooseMeasured}
          />
          <Facts>
            {[
              [w("Mean error", "Erro médio"), num(error)],
              [w("Within 5%", "Dentro de 5%"), num(within)],
              [w("95th percentile", "Percentil 95"), num(high)],
            ]}
          </Facts>
        </div>
        <Takeaway lang={lang}>
          {w(
            <>
              The size follows <Claim show={() => goTo("vertices")}>the vertices</Claim> and, above all, <Claim show={() => goTo("spacing")}>their spacing</Claim>; predicted before encoding, the {numbers.polygons} real polygons come within{" "}
              <Claim show={() => chooseMeasured("grid")}>{numbers.prediction.grid.error}</Claim> on average.
            </>,
            <>
              O tamanho segue <Claim show={() => goTo("vertices")}>os vértices</Claim> e, sobretudo, <Claim show={() => goTo("spacing")}>o espaçamento entre eles</Claim>; na previsão antes de codificar, os {numbers.polygons} polígonos reais ficam, em média, a{" "}
              <Claim show={() => chooseMeasured("grid")}>{num(numbers.prediction.grid.error)}</Claim> do medido.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

interface Effect {
  facts: [readonly [string, string], readonly [string, string], readonly [string, string]];
  text: string;
}

/** What each design does to the bytes: its first and its last contour. */
function effects(lang: Lang, { vertices, scale: scales, spacing, positions }: Numbers): Record<Design, Effect> {
  const w = words(lang);
  const num = numberIn(lang);
  const change = (from: string, to: string) => `${num(from)} → ${num(to)}`;
  const [fewest, most, smallest, largest, even] = [vertices[0]!, vertices.at(-1)!, scales[0]!, scales.at(-1)!, spacing[0]!];
  const uneven = spacing.slice(-3).toSorted((one, other) => value(one.bytes) - value(other.bytes));
  const brazil = positions.filter(({ longitude }) => longitude === "1" || longitude === "47").toSorted((one, other) => value(one.bytes) - value(other.bytes));
  const far = positions.at(-1)!;
  const bits = w("Bits per vertex", "Bits por vértice");
  return {
    vertices: {
      facts: [
        [w("Vertices", "Vértices"), change(fewest.vertices, most.vertices)],
        ["Bytes", change(fewest.bytes, most.bytes)],
        [bits, change(fewest.bits, most.bits)],
      ],
      text: w(
        "More vertices on the same 10 km contour: the bytes grow, but less than the vertices, because closer vertices share longer prefixes and each costs fewer bits.",
        "Mais vértices no mesmo contorno de 10 km: os bytes crescem, mas menos que os vértices, porque vértices mais próximos têm prefixos em comum mais longos e cada um custa menos bits.",
      ),
    },
    scale: {
      facts: [
        [w("Perimeter", "Perímetro"), "100 m → 300 km"],
        ["Bytes", change(smallest.bytes, largest.bytes)],
        [bits, change(smallest.bits, largest.bits)],
      ],
      text: w(
        `The same ${smallest.vertices} vertices on a larger shape: farther apart, they share shorter prefixes, so each costs more bits.`,
        `Os mesmos ${smallest.vertices} vértices numa forma maior: mais afastados, eles têm prefixos em comum mais curtos, e cada um custa mais bits.`,
      ),
    },
    spacing: {
      facts: [
        [w("Spacing", "Espaçamento"), w("uniform → very uneven", "uniforme → muito desigual")],
        ["Bytes", change(even.bytes, `${uneven[0]!.bytes} to ${uneven.at(-1)!.bytes}`)],
        [w("Vertices", "Vértices"), even.vertices],
      ],
      text: w(
        "Same count and perimeter, spacing spread unevenly: the short steps cost few bits, so the blob gets a little smaller.",
        "O mesmo número de vértices e o mesmo perímetro, com espaçamento desigual: os passos curtos custam poucos bits, e o blob fica um pouco menor.",
      ),
    },
    position: {
      facts: [
        [w("Positions", "Posições"), w("4 longitudes × 7 latitudes", "4 longitudes × 7 latitudes")],
        [w("1° W and 47° W", "1° W e 47° W"), `${num(`${brazil[0]!.bytes} to ${brazil.at(-1)!.bytes}`)} B`],
        ["160° W, 80° S", `${num(far.change)} ${w("more than at the equator", "a mais que no equador")}`],
      ],
      text: w(
        "Position changes the bytes only through the shape of the cell: little at the longitudes of Brazil, more far from Greenwich and the equator.",
        "A posição só muda os bytes pela forma da célula: pouco nas longitudes do Brasil, mais longe de Greenwich e do equador.",
      ),
    },
  };
}

const Legend = ({ lang }: { lang: Lang }) => (
  <ul class="rs-key">
    <li>
      <i class="ln" style="background:var(--series-1)" />
      {words(lang)("measured", "medido")}
    </li>
    <li>
      <i class="dash" style="color:var(--series-2)" />
      {words(lang)("predicted before encoding", "previsto antes de codificar")}
    </li>
  </ul>
);

interface ReadingProps {
  lang: Lang;
  item: string;
  vertices: string;
  perimeter: string;
  measured: string;
  /** Not for the positions: the formula was not applied to them. */
  predicted?: string;
  about: string;
}

/** The chosen point in words. */
const Reading = ({ lang, item, vertices, perimeter, measured, predicted, about }: ReadingProps) => {
  const w = words(lang);
  return (
    <p class="rs-read">
      <b>{item}</b> · {vertices} {w("vertices", "vértices")} · {perimeter} km · {w("measured", "medido")} {measured} B{predicted && ` · ${w("predicted", "previsto")} ${predicted} B`} ({about})<span class="src">{w("Binary representation", "Representação binária")}</span>
    </p>
  );
};

/** The public name of a synthetic contour: what makes it different from the others. */
function contourName(lang: Lang, design: Exclude<Design, "position">, { id, vertices }: Contour): string {
  const w = words(lang);
  const num = numberIn(lang);
  if (design === "vertices") return w(`Synthetic contour, 10 km, ${vertices} vertices`, `Contorno sintético, 10 km, ${num(vertices)} vértices`);
  if (design === "scale") {
    const kilometers = id.replace("-km", "").replace("-", ".");
    return w(`Synthetic contour, ${kilometers} km, ${vertices} vertices`, `Contorno sintético, ${num(kilometers)} km, ${vertices} vértices`);
  }
  const [, whole, tenths, draw] = /sd-(\d)-(\d)-draw-(\d)/.exec(id) ?? [];
  return draw
    ? w(`Synthetic contour, uneven spacing (SD ${whole}.${tenths}), draw ${draw}`, `Contorno sintético, espaçamento desigual (DP ${whole},${tenths}), sorteio ${draw}`)
    : w("Synthetic contour, even spacing", "Contorno sintético, espaçamento uniforme");
}

interface ContoursProps {
  lang: Lang;
  about: string;
  design: Exclude<Design, "position">;
  contours: readonly Contour[];
  point: string;
  choose: (point: string) => void;
}

function Contours({ lang, about, design, contours, point, choose }: ContoursProps) {
  const w = words(lang);
  const num = numberIn(lang);
  const s = scales[design];
  const chosen = contours.find(({ id }) => id === point) ?? contours[0]!;
  const x = across[design];
  const measured = contours.map((contour): Point => [x(contour), value(contour.bytes)]);
  const predicted = contours.map((contour): Point => [x(contour), value(contour.predicted)]);
  const spots: Spot<string>[] = contours.map((contour, i) => ({
    id: contour.id,
    at: measured[i]!,
    label: `${contourName(lang, design, contour)}: ${num(contour.bytes)} ${w("bytes measured", "bytes medidos")}, ${num(contour.predicted)} ${w("predicted", "previstos")}`,
  }));
  const bytes = (log: string) => ({ yName: `bytes${log}`, yText: (size: number) => num(size.toLocaleString("en-US")) });
  return (
    <>
      <Spots scale={s} label={w("Contour", "Contorno")} spots={spots} chosen={chosen.id} choose={choose}>
        <Chart scale={s} alt={about}>
          {design === "vertices" && <Axes scale={s} x={[8, 64, 512, 4096]} y={[100, 1000, 10000]} xName={w("vertices (log)", "vértices (log)")} {...bytes(" (log)")} xText={(vertices) => num(vertices.toLocaleString("en-US"))} />}
          {design === "scale" && <Axes scale={s} x={[0.1, 1, 10, 100]} y={[600, 900, 1200, 1500]} xName={w("perimeter, km (log)", "perímetro, km (log)")} {...bytes("")} xText={(perimeter) => num(String(perimeter))} />}
          {design === "spacing" && (
            <Axes scale={s} x={[0, 0.5, 1, 1.5, 2]} y={[960, 1020, 1080, 1140]} xName={w("spread of spacing (SD of log₂ spacing)", "dispersão do espaçamento (DP do log₂ do espaçamento)")} {...bytes("")} xText={(spread) => (spread ? num(spread.toFixed(1)) : "0")} />
          )}
          {design !== "spacing" && (
            <>
              <Line scale={s} points={predicted} class="s2 dash" />
              <Line scale={s} points={measured} class="s1" />
            </>
          )}
          <Dots scale={s} points={predicted} class="s2" radius={3} />
          {contours.map((contour, i) => (
            <circle key={contour.id} class={`pt s1${contour === chosen ? " sel" : ""}`} cx={s.x(measured[i]![0]).toFixed(1)} cy={s.y(measured[i]![1]).toFixed(1)} r="5" />
          ))}
        </Chart>
      </Spots>
      <Legend lang={lang} />
      <Reading
        lang={lang}
        item={contourName(lang, design, chosen)}
        vertices={num(chosen.vertices)}
        perimeter={num(chosen.perimeter)}
        measured={num(chosen.bytes)}
        predicted={num(chosen.predicted)}
        about={num(chosen.error)}
      />
    </>
  );
}

interface PositionsProps {
  lang: Lang;
  about: string;
  positions: readonly Position[];
  longitude: Longitude;
  chooseLongitude: (longitude: Longitude) => void;
  point: string;
  choose: (position: Position) => void;
}

/** The same contour at 28 places: a line for each longitude. */
function Positions({ lang, about, positions, longitude, chooseLongitude, point, choose }: PositionsProps) {
  const w = words(lang);
  const num = numberIn(lang);
  const s = scales.position;
  const lines = LONGITUDES.map((west) => ({ west, line: positions.filter((position) => position.longitude === west) }));
  const chosen = positions.find((position) => place(position) === point && position.longitude === longitude) ?? positions.find((position) => position.longitude === longitude)!;
  const at = ({ latitude, bytes }: Position): Point => [degrees(latitude), value(bytes)];
  const where = ({ longitude: west, latitude }: Position) => w(`the same contour at ${west}° W, ${degrees(latitude)}° S`, `o mesmo contorno a ${west}° W, ${num(String(degrees(latitude)))}° S`);

  // The names of the lines, at their ends, one below the other.
  const ends = lines.map(({ west, line }) => ({ west, x: s.x(at(line.at(-1)!)[0]) + 4, y: s.y(at(line.at(-1)!)[1]) + 4 })).toSorted((one, other) => one.y - other.y);
  ends.forEach((end, i) => (end.y = i ? Math.max(end.y, ends[i - 1]!.y + 16) : end.y));

  return (
    <>
      <Spots
        scale={s}
        label={w("Position", "Posição")}
        spots={positions.map((position) => ({ id: place(position), at: at(position), label: `${where(position)}: ${num(position.bytes)} bytes`, line: position.longitude }))}
        chosen={place(chosen)}
        choose={(id) => choose(positions.find((position) => place(position) === id)!)}
      >
        <Chart scale={s} alt={about}>
          <Axes scale={s} x={[0, 20, 40, 60, 80]} y={[1120, 1130, 1140, 1150, 1160]} xName="latitude, ° S" yName={w("bytes, mean of 5 offsets", "bytes, média de 5 deslocamentos")} yText={(bytes) => num(bytes.toLocaleString("en-US"))} />
          {lines.map(({ west, line }) => (
            <Line key={west} scale={s} points={line.map(at)} class={`${LINE[west]} ${west === longitude ? "on" : "dim"}`} />
          ))}
          {ends.map(({ west, x, y }) => (
            <text key={west} x={x.toFixed(1)} y={y.toFixed(1)} class={`v ${west === longitude ? "on" : "dim"}`}>
              {west}° W
            </text>
          ))}
          {positions.map((position) => {
            const [x, y] = at(position);
            const own = position.longitude === longitude;
            return <circle key={place(position)} class={`pt ${own ? "" : "dim "}${LINE[position.longitude]}${position === chosen ? " sel" : ""}`} cx={s.x(x).toFixed(1)} cy={s.y(y).toFixed(1)} r="4" />;
          })}
        </Chart>
      </Spots>
      <Choice label="Longitude" class="il-seg rs-lonseg" options={LONGITUDES.map((id) => ({ id, label: `${id}° W` }))} chosen={longitude} choose={chooseLongitude} />
      <p class="il-note" style="margin:4px 0 0">
        {w(
          "At 1° W and 47° W the size stays flat with latitude; at 160° W the cell turns into a long parallelogram toward the pole and the same contour needs more bytes.",
          "A 1° W e a 47° W, o tamanho não muda com a latitude; a 160° W, a célula vira um paralelogramo comprido em direção ao polo, e o mesmo contorno precisa de mais bytes.",
        )}
      </p>
      <Reading
        lang={lang}
        item={where(chosen)}
        vertices="256"
        perimeter="10"
        measured={num(chosen.bytes)}
        about={`${w("cell angle", "ângulo da célula")} ${num(chosen.angle)}°, ${num(chosen.change)} ${w("vs the equator", "em relação ao equador")}`}
      />
    </>
  );
}

/** The bits of the refinement fields for each doubling of the spacing: seven bits make a cell ten times finer. */
const REFINEMENT = (7 / Math.log2(10)).toFixed(3);

function Formula({ lang, law }: { lang: Lang; law: Numbers["law"] }) {
  const num = numberIn(lang);
  const formula = (
    <p class="il-eq" tabIndex={0}>
      bytes = ⌈(72 + 16·C + 89·P + Σᵢ clamp({num(law.fixed)} + {num(law.doubling)}·log₂(gᵢ / 1 cm), 9, 69)) / 8⌉
    </p>
  );
  return words(lang)(
    <>
      <p>The formula predicts the bytes from the structure (components and parts) and the spacing gᵢ between consecutive vertices of the densified sequence, measured on the grid, before the vertices become cells:</p>
      {formula}
      <p>
        Each doubling of the spacing costs about {law.doubling} bits per vertex, close to the {REFINEMENT} bits of the refinement fields. The coefficients were calibrated only on synthetic data; the real data and the other longitudes are the validation set.
      </p>
    </>,
    <>
      <p>A fórmula prevê os bytes a partir da estrutura (componentes e partes) e do espaçamento gᵢ entre vértices consecutivos da sequência densificada, medido na grade, antes de os vértices virarem células:</p>
      {formula}
      <p>
        Cada vez que o espaçamento dobra, um vértice custa cerca de {num(law.doubling)} bits a mais, perto dos {num(REFINEMENT)} bits dos campos de refinamento. Os coeficientes foram calibrados só em dados sintéticos; os dados reais e as outras longitudes são o
        conjunto de validação.
      </p>
    </>,
  );
}

function Sources({ lang, manifests }: { lang: Lang; manifests: Numbers["manifests"] }) {
  const step = (text: string) => (
    <Term id="densificationStep" lang={lang}>
      {text}
    </Term>
  );
  const canonical = (text: string) => (
    <Term id="canonicalization" lang={lang}>
      {text}
    </Term>
  );
  return words(lang)(
    <p>
      Frozen result of the base at 500 m (manifest <code>{manifests.base}</code>), produced with itacart 1.2.2 and reproduced equal with version 1.3.0 (manifest <code>{manifests.again}</code>): size prediction and its law, designed contours, positions,{" "}
      {step("densification step")}, other encodings, coarser levels, {canonical("canonicalization")}, fidelity and the neighbor-cell code; the reference figures of the spacing law, the designs and the positions. The times per item were measured with version
      1.3.0.
    </p>,
    <p>
      Resultado congelado da base a 500 m (manifesto <code>{manifests.base}</code>), produzido com a itacart 1.2.2 e reproduzido igual com a versão 1.3.0 (manifesto <code>{manifests.again}</code>): previsão do tamanho e a sua lei, contornos desenhados,
      posições, {step("passo de densificação")}, outras codificações, níveis mais grossos, {canonical("canonização")}, fidelidade e o código de célula vizinha; as figuras de referência da lei do espaçamento, dos desenhos e das posições. Os tempos por item
      foram medidos com a versão 1.3.0.
    </p>,
  );
}
