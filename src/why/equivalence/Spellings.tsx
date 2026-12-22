/**
 * The figure of the page: the polygon of the zoo as one spelling writes it, from a vertex and in a direction; beside it, the spelling, its
 * bytes and its hash, compared with the reference spelling. Every spelling and its hash come from the build.
 */
import polygon from "../../generated/example/polygon.json";
import example from "../../generated/example/geometric-equivalence.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, numberIn, Takeaway } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";
import { type Vertex } from "../Vertices";
import { Arrows } from "./Arrows";
import { type Direction, type Format, type Writer, DIRECTIONS, FORMATS, useStart, WRITERS } from "./state";

const DECIMALS = example.decimals.map(String);
const REFERENCE = "V1 counterclockwise geojson first 8";
type Spelling = (typeof example.spellings)[typeof REFERENCE];
const spellings = example.spellings as Record<string, Spelling>;
const moved = example.moved as Record<string, { vertex: string; distance: string; to: number[]; bar: number; barText: string } | null>;

export default function Spellings({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [start, chooseStart] = useStart();
  const [direction, chooseDirection] = useChoice<Direction>("direction", DIRECTIONS, "counterclockwise");
  const [format, chooseFormat] = useChoice<Format>("format", FORMATS, "geojson");
  const [writer, chooseWriter] = useChoice<Writer>("writer", WRITERS, "first");
  const [decimals, chooseDecimals] = useChoice("decimals", DECIMALS, DECIMALS[0]!);
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "formats", name: w("Formats", "Formatos"), body: <Formats lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources /> },
  ]);
  const key = `${start} ${direction} ${format} ${writer} ${decimals}`;
  const spelling = spellings[key]!;
  const shift = moved[decimals];
  const same = key === REFERENCE;
  const [x, y] = polygon.vertices[Number(start.slice(1)) - 1]!;
  const vertices = Object.keys(polygon.ground) as Vertex[];
  const show = (choices: { start?: Vertex; direction?: Direction; format?: Format; writer?: Writer; decimals?: string }) => () => {
    if (choices.start) chooseStart(choices.start);
    if (choices.direction) chooseDirection(choices.direction);
    if (choices.format) chooseFormat(choices.format);
    if (choices.writer) chooseWriter(choices.writer);
    if (choices.decimals) chooseDecimals(choices.decimals);
  };
  const reference = show({ start: "V1", direction: "counterclockwise", format: "geojson", writer: "first", decimals: DECIMALS[0]! });
  const binary = format === "wkb";
  const writers = binary ? ["Little-endian", "Big-endian"] : [w("Compact", "Compacta"), w("Spaced", "Espaçada")];
  const names = { geojson: "GeoJSON", wkt: "WKT", wkb: w("WKB, as hex", "WKB, em hexadecimal") };
  const ways = { counterclockwise: w("counter-clockwise", "anti-horário"), clockwise: w("clockwise", "horário") };

  return (
    <section class="il-stage" aria-label={w("Exploration: one polygon, many spellings", "Exploração: um polígono, muitas grafias")}>
      <div class="vis">
        <div class="ex-map">
          <svg class="m-svg" viewBox="0 0 560 560" role="img" aria-label={w(`The zoo polygon starting at ${start}, ${ways[direction]}`, `O polígono do zoológico a partir do ${start}, no sentido ${ways[direction]}`)}>
            <path class="m-coord solid" d={polygon.outline} />
            <Arrows clockwise={direction === "clockwise"} />
            <circle class="ae-start" cx={x} cy={y} r="18" />
            <path class="m-scale" d={`M24 536 h${polygon.bar.length} M24 530 v12 M${24 + polygon.bar.length} 530 v12`} />
            <text class="m-lbl" x="24" y="522">
              {polygon.bar.text}
            </text>
          </svg>
          {shift && (
            <div class="ex-inset" aria-label={w(`${shift.vertex}: the vertex moved ${shift.distance}`, `${shift.vertex}: o vértice se moveu ${num(shift.distance)}`)}>
              <svg viewBox="0 0 140 140" aria-hidden="true">
                <path class="m-shift" d={`M70 70 L${shift.to[0]} ${shift.to[1]}`} />
                <circle class="m-v" cx="70" cy="70" r="5" />
                <circle class="ae-rounded" cx={shift.to[0]} cy={shift.to[1]} r="6" />
                <path class="m-scale" d={`M10 126 h${shift.bar} M10 121 v10 M${10 + shift.bar} 121 v10`} />
              </svg>
              <p>
                <b>{shift.vertex}</b> {w("moved", "se moveu")} {num(shift.distance)}
                <span>
                  {w("bar", "barra")}: {shift.barText}
                </span>
              </p>
            </div>
          )}
        </div>
        <StageTip lang={lang}>
          {w(
            "The zoo polygon as written: the ring starts at the highlighted vertex and runs in the direction of the arrows. With fewer decimals, the inset shows how far the most affected vertex moved.",
            "O polígono do zoológico como escrito: o anel começa no vértice destacado e segue no sentido das setas. Com menos casas decimais, o detalhe mostra quanto se moveu o vértice mais afetado.",
          )}
        </StageTip>
        <Marks>
          {[
            ["ks", w("the zoo, as written", "o zoológico, como escrito")],
            ["kv", w("start vertex and direction", "vértice inicial e sentido")],
            ["kr", w("rounded position", "posição arredondada")],
          ]}
        </Marks>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            {w("Start at", "Começar no")} <span class="v">{start}</span>
          </p>
          <Choice class="ex-vp" label={w("Start vertex", "Vértice inicial")} options={vertices.map((id) => ({ id, label: id }))} chosen={start} choose={chooseStart} />
        </div>
        <div class="">
          <p class="ex-lbl">{w("Direction", "Sentido")}</p>
          <Choice
            class="il-seg"
            label={w("Direction", "Sentido")}
            options={[
              { id: "counterclockwise", label: w("Counter-clockwise", "Anti-horário") },
              { id: "clockwise", label: w("Clockwise", "Horário") },
            ]}
            chosen={direction}
            choose={chooseDirection}
          />
        </div>
        <div class="">
          <p class="ex-lbl">{w("Format", "Formato")}</p>
          <Choice class="il-seg" label={w("Format", "Formato")} options={FORMATS.map((id) => ({ id, label: id === "wkb" ? "WKB" : names[id] }))} chosen={format} choose={chooseFormat} />
        </div>
        <div class="">
          <p class="ex-lbl">{w("Writer", "Escrita")}</p>
          <Choice class="il-seg" label={w("Writer", "Escrita")} options={WRITERS.map((id, i) => ({ id, label: writers[i]! }))} chosen={writer} choose={chooseWriter} />
        </div>
        <div class="">
          <p class="ex-lbl">{w("Decimals", "Casas decimais")}</p>
          <Choice class="il-seg" label={w("Decimals", "Casas decimais")} options={DECIMALS.map((id) => ({ id, label: id }))} chosen={decimals} choose={chooseDecimals} />
        </div>
        <div class="ex-spell" aria-live="polite">
          <p class="ex-lbl">
            {names[format]} · {spelling.bytes} bytes
          </p>
          <pre class="code" tabIndex={0}>{spelling.text}</pre>
          <p class="hash">
            <span>keccak256</span>
            <code>0x{spelling.hash}</code>
          </p>
        </div>
        <ul class="ex-cmp" aria-label={w("Compared with the reference spelling", "Comparada com a grafia de referência")}>
          <li class={shift ? "no" : "yes"}>
            <span>{w("Same geometry?", "Mesma geometria?")}</span>
            <b>{shift ? w(`No · vertices moved up to ${shift.distance}`, `Não · vértices movidos até ${num(shift.distance)}`) : w("Yes · representation only", "Sim · só a representação")}</b>
          </li>
          <li class={same ? "yes" : "no"}>
            <span>{w("Same bytes?", "Mesmos bytes?")}</span>
            <b>{same ? w("Yes", "Sim") : w(`No · ${spelling.bytes} bytes`, `Não · ${spelling.bytes} bytes`)}</b>
          </li>
          <li class={same ? "yes" : "no"}>
            <span>{w("Same hash?", "Mesmo hash?")}</span>
            <b>{same ? w("Yes", "Sim") : w("No", "Não")}</b>
          </li>
        </ul>
        <Takeaway lang={lang}>
          {w(
            <>
              Start, direction, format and writer change only the representation, as <Claim show={show({ start: "V3" })}>at V3</Claim>, <Claim show={show({ direction: "clockwise" })}>clockwise</Claim> or{" "}
              <Claim show={show({ format: "wkb", writer: "second" })}>in WKB, big-endian</Claim>, yet every change gives other bytes and another hash. Dropping to{" "}
              <Claim show={show({ decimals: "6" })}>6 decimals</Claim> moves the vertices. All are compared with <Claim show={reference}>the reference</Claim>.
            </>,
            <>
              Início, sentido, formato e escrita mudam só a representação, como <Claim show={show({ start: "V3" })}>no V3</Claim>, <Claim show={show({ direction: "clockwise" })}>no sentido horário</Claim> ou{" "}
              <Claim show={show({ format: "wkb", writer: "second" })}>em WKB, big-endian</Claim>, mas cada mudança dá outros bytes e outro hash. Descer para{" "}
              <Claim show={show({ decimals: "6" })}>6 casas</Claim> move os vértices. Todas são comparadas com <Claim show={reference}>a referência</Claim>.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Method = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "The spellings are built from the original coordinates, which have 7 decimals, written with 8, 7 or 6 decimals (rounding half to even), from each starting vertex and in both directions, as GeoJSON, WKT or WKB. The hash is keccak256 of the UTF-8 text or of the WKB bytes, computed when the site is built.",
      "As grafias são feitas a partir das coordenadas originais, que têm 7 casas decimais, escritas com 8, 7 ou 6 casas (arredondamento meio para par), a partir de cada vértice inicial e nos dois sentidos, em GeoJSON, WKT ou WKB. O hash é o keccak256 do texto em UTF-8 ou dos bytes do WKB, calculado quando o site é construído.",
    )}
  </p>
);

const Formats = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "WKB writes each coordinate as a 64-bit floating-point number, so a two-dimensional vertex takes 128 bits; its first byte declares the byte order. GeoJSON writes decimal degrees, where six decimal places amount to about 10 cm. None of the formats fixes a single spelling: the starting vertex of a ring, at least, is left free.",
      "O WKB escreve cada coordenada como um número de ponto flutuante de 64 bits, e assim um vértice bidimensional ocupa 128 bits; o seu primeiro byte declara a ordem dos bytes. O GeoJSON escreve graus decimais, em que seis casas equivalem a cerca de 10 cm. Nenhum dos formatos fixa uma grafia única: o vértice inicial de um anel, ao menos, fica livre.",
    )}
  </p>
);

const Sources = () => <p>Herring (2011), OGC Simple Feature Access; Butler et al. (2016), RFC 7946.</p>;
